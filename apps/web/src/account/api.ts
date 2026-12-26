import type { AccountView, RecordView, SolvedDays, SoloResult, Technique } from '@sudoku/model';

import { request } from '../network/request';

export type Provider = 'google' | 'apple';

export function fetchAccount(): Promise<AccountView> {
  return request('account');
}

export function fetchRecords(): Promise<RecordView[]> {
  return request('results');
}

export async function sendResults(results: SoloResult[]): Promise<void> {
  await request('results', results);
}

export function shareDays(days: SolvedDays): Promise<SolvedDays> {
  return request('daily', days);
}

export function shareLessons(lessons: Technique[]): Promise<Technique[]> {
  return request('lessons', lessons);
}

export async function addressOf(provider: Provider, back: string): Promise<string> {
  const { url } = await request<{ url: string }>('auth/sign-in/social', {
    provider,
    callbackURL: back,
    errorCallbackURL: back,
    disableRedirect: true,
  });
  return url;
}

export async function sendCode(email: string): Promise<void> {
  await request('auth/email-otp/send-verification-otp', { email, type: 'sign-in' });
}

export async function enterCode(email: string, otp: string): Promise<void> {
  await request('auth/sign-in/email-otp', { email, otp });
}

export async function rename(name: string): Promise<void> {
  await request('auth/update-user', { name });
}

export async function signOut(): Promise<void> {
  await request('auth/sign-out', {});
}

export async function deleteAccount(): Promise<void> {
  await request('auth/delete-user', {});
}
