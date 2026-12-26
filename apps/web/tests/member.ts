import { randomUUID } from 'node:crypto';

import { expect, test, type Page } from '@playwright/test';

import type { FriendAction, FriendsView, SoloResult } from '@sudoku/model';

import { codeFor } from './mailbox';

export class Member {
  constructor(readonly page: Page) {}

  static async signIn(page: Page, name: string): Promise<Member> {
    const member = new Member(page);
    const email = `${randomUUID()}@example.com`;
    await member.#post('auth/email-otp/send-verification-otp', { email, type: 'sign-in' });
    await member.#post('auth/sign-in/email-otp', { email, otp: await codeFor(email) });
    await member.#post('auth/update-user', { name });
    return member;
  }

  async friends(action?: FriendAction): Promise<FriendsView> {
    if (action) return this.#post('friends', action);
    return (await this.page.request.get('/api/friends')).json();
  }

  async befriend(other: Member): Promise<void> {
    const { number } = await other.friends();
    const { people } = await this.friends({ type: 'ask', number });
    const [request] = (await other.friends()).people;
    expect(people).toHaveLength(1);
    await other.friends({ type: 'accept', person: request!.id });
  }

  async play(points: number): Promise<void> {
    const result: SoloResult = { id: randomUUID(), level: 'easy', won: true, seconds: 300, points };
    await this.#post('results', [result]);
  }

  async lookAgain(): Promise<void> {
    await this.page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  }

  async #post<Body>(path: string, data: unknown): Promise<Body> {
    const origin = test.info().project.use.baseURL!;
    const response = await this.page.request.post(`/api/${path}`, { data, headers: { origin } });
    expect(response.ok(), `${path} answered ${response.status()}`).toBe(true);
    return response.json().catch(() => null);
  }
}

export async function signInByEmail(page: Page): Promise<void> {
  const email = `${randomUUID()}@example.com`;
  await page.getByRole('textbox', { name: '¿Cuál es tu correo?' }).fill(email);
  await page.getByRole('button', { name: 'Enviar código' }).click();
  await expect(page.getByRole('textbox', { name: 'Código del correo' })).toBeFocused();
  await page.keyboard.type(await codeFor(email));
  await chooseName(page);
}

export async function chooseName(page: Page, name?: string): Promise<void> {
  const field = page.getByRole('textbox', { name: '¿Qué nombre quieres que se vea?' });
  await expect(field).toBeFocused();
  if (name) await field.fill(name);
  await page.getByRole('button', { name: 'Usar este nombre' }).click();
}
