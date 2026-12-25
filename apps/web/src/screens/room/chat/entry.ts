import type { Room } from '../../../room/room.svelte';
import { text } from '../../../text/es';

export function chatEntry({ isChatty, talk }: Room) {
  if (!isChatty) return { icon: 'smile', name: text.reactions, label: text.reactions } as const;
  const label = talk.unread > 0 ? text.unreadChat(talk.unread) : text.chat;
  return { icon: 'chat', name: text.chat, label } as const;
}
