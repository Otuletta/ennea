import { untrack } from 'svelte';

import { language } from '../text/language.svelte';

export class RequestFailed extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(`The request failed (${status})`);
  }
}

export async function request<Body>(path: string, body?: unknown): Promise<Body> {
  const headers = { 'accept-language': untrack(() => language.current) };
  const post: RequestInit = {
    method: 'POST',
    headers: { ...headers, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  };
  const response = await fetch(`/api/${path}`, body === undefined ? { headers } : post);
  const answer = await response.json().catch(() => null);
  if (!response.ok) throw new RequestFailed(response.status, answer?.code ?? '');
  return answer as Body;
}
