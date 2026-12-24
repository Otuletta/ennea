import type { AccountView, RecordView, SoloResult } from '@sudoku/model';

export type Provider = 'google' | 'apple';

export class RequestFailed extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(`The request failed (${status})`);
  }
}

export function fetchAccount(): Promise<AccountView> {
  return call('account');
}

export function fetchRecords(): Promise<RecordView[]> {
  return call('results');
}

export async function sendResults(results: SoloResult[]): Promise<void> {
  await call('results', results);
}

export async function addressOf(provider: Provider, back: string): Promise<string> {
  const request = { provider, callbackURL: back, errorCallbackURL: back, disableRedirect: true };
  const { url } = await call<{ url: string }>('auth/sign-in/social', request);
  return url;
}

export async function sendCode(email: string): Promise<void> {
  await call('auth/email-otp/send-verification-otp', { email, type: 'sign-in' });
}

export async function enterCode(email: string, otp: string, name: string): Promise<void> {
  await call('auth/sign-in/email-otp', { email, otp, name });
}

export async function rename(name: string): Promise<void> {
  await call('auth/update-user', { name });
}

export async function signOut(): Promise<void> {
  await call('auth/sign-out', {});
}

export async function deleteAccount(): Promise<void> {
  await call('auth/delete-user', {});
}

async function call<Body>(path: string, body?: unknown): Promise<Body> {
  const request: RequestInit = {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  };
  const response = await fetch(`/api/${path}`, body === undefined ? undefined : request);
  const answer = await response.json().catch(() => null);
  if (!response.ok) throw new RequestFailed(response.status, answer?.code ?? '');
  return answer as Body;
}
