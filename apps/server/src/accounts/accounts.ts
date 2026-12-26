import type { IncomingMessage, ServerResponse } from 'node:http';

import { betterAuth } from 'better-auth';
import { fromNodeHeaders, toNodeHandler } from 'better-auth/node';
import { emailOTP } from 'better-auth/plugins/email-otp';

import {
  CODE_LENGTH,
  preferredLanguage,
  type Language,
  type Profile,
  type SignInWay,
} from '@sudoku/model';

import { tidyName } from '../checks';
import { randomCode } from '../codes';
import { codeLetter } from '../mail/letters';
import type { Database } from '../storage/database';
import { APPLE, appleSecret } from './apple';
import type { AccountSettings } from './settings';

const SESSION_LIFE = 60 * 24 * 60 * 60;
const CODE_LIFE = 10 * 60;
const NO_TOKENS = { accessToken: null, refreshToken: null, idToken: null };
const NO_TRACES = { ipAddress: null, userAgent: null };

export type KeepAlive = (work: Promise<void>) => void;

export interface Member extends Profile {
  id: string;
}

export class Accounts {
  readonly ways: SignInWay[];
  readonly handle: (request: IncomingMessage, response: ServerResponse) => Promise<void>;
  readonly #auth: ReturnType<typeof createAuth>;

  constructor(database: Database, settings: AccountSettings, keepAlive: KeepAlive) {
    const { google, apple, sendMail } = settings;
    const ways: SignInWay[] = ['google', 'apple', 'email'];
    const keys = { google, apple, email: sendMail };
    this.ways = ways.filter((way) => keys[way] !== null);
    this.#auth = createAuth(database, settings, keepAlive);
    this.handle = toNodeHandler(this.#auth);
  }

  async whoIs({ headers }: IncomingMessage): Promise<Member | null> {
    if (!headers.cookie) return null;
    const session = await this.#auth.api.getSession({ headers: fromNodeHeaders(headers) });
    if (!session) return null;
    const { id, name, email, isNamed } = session.user;
    return { id, name, email, isNamed };
  }
}

export function createAuth(
  { dialect }: Database,
  { secret, site, hasLimits, google, apple, sendMail }: AccountSettings,
  keepAlive: KeepAlive,
) {
  const isSecure = site.address.startsWith('https:');
  return betterAuth({
    appName: 'Enneada',
    secret,
    baseURL: {
      allowedHosts: site.hosts,
      fallback: site.address,
      protocol: isSecure ? 'https' : 'http',
    },
    database: { dialect, type: 'postgres', transaction: true },
    telemetry: { enabled: false },
    trustedOrigins: apple ? [APPLE] : [],
    rateLimit: { enabled: hasLimits, storage: 'database', modelName: 'rate_limits' },
    user: {
      modelName: 'users',
      deleteUser: { enabled: true },
      additionalFields: { isNamed: { type: 'boolean', defaultValue: false, input: false } },
    },
    session: { modelName: 'sessions', expiresIn: SESSION_LIFE, freshAge: 0 },
    account: { modelName: 'accounts' },
    verification: { modelName: 'verifications' },
    advanced: { useSecureCookies: isSecure, disableOriginCheck: false },
    databaseHooks: {
      user: {
        create: { before: async (user) => ({ data: { ...tidy(user), image: null } }) },
        update: { before: async (user) => ({ data: named(tidy(user)) }) },
      },
      account: {
        create: { before: async () => ({ data: NO_TOKENS }) },
        update: { before: async () => ({ data: NO_TOKENS }) },
      },
      session: {
        create: { before: async () => ({ data: NO_TRACES }) },
      },
    },
    socialProviders: {
      ...(google && {
        google: {
          ...google,
          mapProfileToUser: ({ given_name, name }) => ({ name: given_name || name }),
        },
      }),
      ...(apple && {
        apple: async () => ({
          clientId: apple.clientId,
          clientSecret: await appleSecret(apple),
        }),
      }),
    },
    plugins: [
      emailOTP({
        otpLength: CODE_LENGTH,
        expiresIn: CODE_LIFE,
        storeOTP: 'hashed',
        generateOTP: () => randomCode(CODE_LENGTH),
        sendVerificationOTP: async ({ email, otp }, context) => {
          if (!sendMail) throw new Error('Signing in by email is not set up');
          const letter = codeLetter(email, otp, languageOf(context?.headers));
          keepAlive(sendMail(letter).catch((error) => console.error(error)));
        },
      }),
    ],
  });
}

function languageOf(headers?: Headers): Language {
  return preferredLanguage(headers?.get('accept-language')?.split(',') ?? []);
}

function named<User extends { name?: string }>(user: User): User & { isNamed?: boolean } {
  return user.name ? { ...user, isNamed: true } : user;
}

function tidy<User extends { name?: string }>(user: User): User {
  if (user.name === undefined) return user;
  return { ...user, name: tidyName(user.name) };
}
