import type { RoomGlance, RoomRequest, Settings } from '@sudoku/model';

import { request } from '../network/request';

const FIRST_SETTINGS: Settings = { mode: 'race', level: 'medium', powers: true };

export async function openRoom(opening: RoomRequest): Promise<string> {
  const { code } = await request<{ code: string }>('rooms', opening);
  return code;
}

export function createRoom(): Promise<string> {
  return openRoom({ access: 'invited', settings: FIRST_SETTINGS });
}

export function glanceAt(code: string): Promise<RoomGlance> {
  return request<RoomGlance>(`rooms?code=${code}`);
}

export function socketUrl(code: string): string {
  const url = new URL(`/api/rooms?code=${code}`, location.href);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  return url.href;
}
