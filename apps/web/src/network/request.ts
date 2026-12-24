export class RequestFailed extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(`The request failed (${status})`);
  }
}

export async function request<Body>(path: string, body?: unknown): Promise<Body> {
  const post: RequestInit = {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  };
  const response = await fetch(`/api/${path}`, body === undefined ? undefined : post);
  const answer = await response.json().catch(() => null);
  if (!response.ok) throw new RequestFailed(response.status, answer?.code ?? '');
  return answer as Body;
}
