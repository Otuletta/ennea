import type { ChatLine, ClientMessage, PlayerId, Reaction } from '@sudoku/model';

import { sound } from '../sound/sound.svelte';
import { tidy } from '../text/tidy';

const BUBBLE_TIME = 4_500;
const MOST_BUBBLES = 3;
const MOST_REMARKS = 200;
const REACTION_REST = 400;
const HURRY_TIME = 2_500;

export interface Remark {
  key: string;
  player: PlayerId;
  name: string;
  text: string;
  reaction?: Reaction;
}

export class Talk {
  readonly #send: (message: ClientMessage) => void;
  readonly #isMine: (player: PlayerId) => boolean;
  #lastLine: number | null = null;
  #askedFor: number | null = null;
  #unheard = '';
  #reactedAt = 0;
  #count = 0;

  remarks = $state.raw<Remark[]>([]);
  bubbles = $state.raw<Remark[]>([]);
  unread = $state(0);
  draft = $state('');
  isOpen = $state(false);
  isHurried = $state(false);

  constructor(send: (message: ClientMessage) => void, isMine: (player: PlayerId) => boolean) {
    this.#send = send;
    this.#isMine = isMine;
  }

  open(): void {
    this.isOpen = true;
    this.unread = 0;
    this.hush();
  }

  close(): void {
    this.isOpen = false;
  }

  toggle(): void {
    if (this.isOpen) this.close();
    else this.open();
  }

  say(): void {
    const text = tidy(this.draft);
    if (!text) return;
    this.#send({ type: 'command', command: { type: 'say', text } });
    this.#unheard = text;
    this.draft = '';
  }

  react(reaction: Reaction): void {
    const now = Date.now();
    if (now - this.#reactedAt < REACTION_REST) return;
    this.#reactedAt = now;
    this.#send({ type: 'command', command: { type: 'react', reaction } });
  }

  hear(line: ChatLine): void {
    if (line.id === (this.#lastLine ?? 0) + 1) this.#add([line]);
  }

  watch(player: PlayerId, name: string, reaction: Reaction): void {
    const remark = { key: this.#nextKey(), player, name, text: '', reaction };
    this.#keep([remark]);
    this.#show(remark);
  }

  announce(player: PlayerId, name: string, text: string): void {
    this.#show({ key: this.#nextKey(), player, name, text });
  }

  catchUp(said: number): void {
    this.#lastLine ??= said === 0 ? 0 : null;
    if (said <= (this.#lastLine ?? 0) || said === this.#askedFor) return;
    this.#askedFor = said;
    this.#send({ type: 'chat' });
  }

  load(lines: ChatLine[]): void {
    const isFirstTime = this.#lastLine === null;
    this.#add(
      lines.filter(({ id }) => id > (this.#lastLine ?? 0)),
      isFirstTime,
    );
  }

  hush(): void {
    this.bubbles = [];
  }

  slowDown(): void {
    this.#takeBack();
    this.isHurried = true;
    setTimeout(() => (this.isHurried = false), HURRY_TIME);
  }

  lose(): void {
    this.#askedFor = null;
    this.#takeBack();
  }

  #takeBack(): void {
    this.draft ||= this.#unheard;
  }

  #settle(text: string): void {
    if (text !== this.#unheard) return;
    this.#unheard = '';
    if (this.draft === text) this.draft = '';
  }

  #keep(remarks: Remark[]): void {
    this.remarks = [...this.remarks, ...remarks].slice(-MOST_REMARKS);
  }

  #add(lines: ChatLine[], isOld = false): void {
    const last = lines.at(-1);
    if (!last) return;
    this.#lastLine = last.id;
    const remarks = lines.map(({ id, player, name, text }) => {
      return { key: `line-${id}`, player, name, text };
    });
    this.#keep(remarks);
    for (const { player, text } of lines) if (this.#isMine(player)) this.#settle(text);
    if (isOld) return;
    for (const remark of remarks) {
      if (!this.isOpen && !this.#isMine(remark.player)) this.unread += 1;
      this.#show(remark);
    }
  }

  #show(remark: Remark): void {
    if (!this.#isMine(remark.player)) sound.play('message');
    if (this.isOpen) return;
    this.bubbles = [...this.bubbles, remark].slice(-MOST_BUBBLES);
    setTimeout(() => {
      this.bubbles = this.bubbles.filter((other) => other !== remark);
    }, BUBBLE_TIME);
  }

  #nextKey(): string {
    this.#count += 1;
    return `moment-${this.#count}`;
  }
}
