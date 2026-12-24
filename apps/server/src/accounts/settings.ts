import type { AppleKeys } from './apple';
import { resend, type SendCode } from './mail';

export interface GoogleKeys {
  clientId: string;
  clientSecret: string;
}

export interface Site {
  address: string;
  hosts: string[];
}

export interface AccountSettings {
  secret: string;
  site: Site;
  hasLimits: boolean;
  google: GoogleKeys | null;
  apple: AppleKeys | null;
  sendCode: SendCode | null;
}

type Environment = Record<string, string | undefined>;

export function providersFrom(environment: Environment) {
  return {
    google: googleFrom(environment),
    apple: appleFrom(environment),
    sendCode: mailFrom(environment),
  };
}

function googleFrom({ GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET }: Environment): GoogleKeys | null {
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) return null;
  return { clientId: GOOGLE_CLIENT_ID, clientSecret: GOOGLE_CLIENT_SECRET };
}

function appleFrom({
  APPLE_CLIENT_ID,
  APPLE_TEAM_ID,
  APPLE_KEY_ID,
  APPLE_PRIVATE_KEY,
}: Environment): AppleKeys | null {
  if (!APPLE_CLIENT_ID || !APPLE_TEAM_ID || !APPLE_KEY_ID || !APPLE_PRIVATE_KEY) return null;
  return {
    clientId: APPLE_CLIENT_ID,
    teamId: APPLE_TEAM_ID,
    keyId: APPLE_KEY_ID,
    privateKey: APPLE_PRIVATE_KEY.replaceAll('\\n', '\n'),
  };
}

function mailFrom({ RESEND_API_KEY, MAIL_FROM }: Environment): SendCode | null {
  return RESEND_API_KEY && MAIL_FROM ? resend(RESEND_API_KEY, MAIL_FROM) : null;
}
