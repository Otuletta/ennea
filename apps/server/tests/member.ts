import type {
  AccountView,
  FriendAction,
  FriendsView,
  RecordView,
  SolvedDays,
  Technique,
} from '@sudoku/model';

import type { World } from './support';

export class Member {
  readonly #host: string;
  readonly #language: string;
  readonly #cookies = new Map<string, string>();

  constructor(host: string, language = 'es') {
    this.#host = host;
    this.#language = language;
  }

  static async byEmail(world: World, host: string, email: string, name = 'Ana'): Promise<Member> {
    const member = new Member(host);
    await member.askForCode(email);
    const response = await member.enterCode(email, world.codes.get(email)!, name);
    if (!response.ok) throw new Error(`The code was refused (${response.status})`);
    return member;
  }

  get cookie(): string {
    return [...this.#cookies].map(([name, value]) => `${name}=${value}`).join('; ');
  }

  async call(path: string, body?: unknown, origin = `http://${this.#host}`): Promise<Response> {
    const response = await fetch(`http://${this.#host}/api/${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        'content-type': 'application/json',
        'accept-language': this.#language,
        origin,
        cookie: this.cookie,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      redirect: 'manual',
    });
    for (const cookie of response.headers.getSetCookie()) {
      const [pair = ''] = cookie.split(';');
      const [name = '', value = ''] = pair.split(/=(.*)/);
      if (value) this.#cookies.set(name, value);
      else this.#cookies.delete(name);
    }
    return response;
  }

  askForCode(email: string): Promise<Response> {
    return this.call('auth/email-otp/send-verification-otp', { email, type: 'sign-in' });
  }

  enterCode(email: string, otp: string, name = ''): Promise<Response> {
    return this.call('auth/sign-in/email-otp', { email, otp, name });
  }

  async account(): Promise<AccountView> {
    return (await this.call('account')).json() as Promise<AccountView>;
  }

  async friends(action?: FriendAction): Promise<FriendsView> {
    return (await this.call('friends', action)).json() as Promise<FriendsView>;
  }

  async solve(onTime: number[], late: number[] = []): Promise<SolvedDays> {
    return (await this.call('daily', { onTime, late })).json() as Promise<SolvedDays>;
  }

  async learn(...techniques: Technique[]): Promise<Technique[]> {
    return (await this.call('lessons', techniques)).json() as Promise<Technique[]>;
  }

  async records(): Promise<RecordView[]> {
    return (await this.call('results')).json() as Promise<RecordView[]>;
  }
}
