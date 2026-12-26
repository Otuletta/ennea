import type { ChallengeView, Level, Race, RunRequest, SavedGame } from '@sudoku/model';

import { request } from '../network/request';

export async function openChallenge(run: RunRequest): Promise<string> {
  const { code } = await request<{ code: string }>('challenges', run);
  return code;
}

export function fetchChallenge(code: string, run: string | null): Promise<ChallengeView> {
  return request(`challenges?${new URLSearchParams({ code, run: run ?? '' })}`);
}

export function sendRun(code: string, run: RunRequest): Promise<ChallengeView> {
  return request(`challenges/runs?${new URLSearchParams({ code })}`, run);
}

export function fetchRecorded(level: Level): Promise<Race | null> {
  return request(`recordings?${new URLSearchParams({ level })}`);
}

export async function shareRecording(game: SavedGame): Promise<void> {
  await request('recordings', game);
}
