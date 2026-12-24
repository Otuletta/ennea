import type { FriendAction, FriendsView, Invitation, Person } from '@sudoku/model';

import { request } from '../network/request';

const GLANCE = 20_000;
const CLOSE_LOOK = 5_000;
const ORDER = ['asks', 'online', 'offline', 'asked'];

class Friends {
  view = $state.raw<FriendsView | null>(null);
  #room: string | null = null;
  #isFollowing = false;
  #watchers = 0;
  #acting = 0;
  #latest = 0;
  #timer = 0;

  readonly people: Person[] = $derived(
    (this.view?.people ?? []).toSorted((a, b) => rank(a) - rank(b)),
  );
  readonly accepted = $derived(this.people.filter(({ bond }) => bond === 'friend'));
  readonly requests = $derived(this.people.filter(({ bond }) => bond === 'asks').length);
  readonly invitation: Invitation | null = $derived(this.view?.invitations[0] ?? null);

  follow(room: string | null): () => void {
    this.#room = room;
    this.#isFollowing = true;
    const look = () => this.#look();
    document.addEventListener('visibilitychange', look);
    look();
    return () => {
      this.#isFollowing = false;
      clearTimeout(this.#timer);
      document.removeEventListener('visibilitychange', look);
    };
  }

  lookClosely(): () => void {
    this.#watchers += 1;
    this.#look();
    return () => {
      this.#watchers -= 1;
    };
  }

  forget(): void {
    this.#latest += 1;
    this.view = null;
  }

  async act(action: FriendAction): Promise<Person[]> {
    this.#acting += 1;
    try {
      return (await this.#refresh(action)).people;
    } finally {
      this.#acting -= 1;
    }
  }

  #look(): void {
    clearTimeout(this.#timer);
    if (!this.#isFollowing || document.visibilityState !== 'visible') return;
    if (this.#acting === 0) this.#refresh().catch(() => undefined);
    const pause = this.#watchers > 0 ? CLOSE_LOOK : GLANCE;
    this.#timer = window.setTimeout(() => this.#look(), pause);
  }

  async #refresh(action?: FriendAction): Promise<FriendsView> {
    this.#latest += 1;
    const turn = this.#latest;
    const path = this.#room ? `friends?room=${this.#room}` : 'friends';
    const view = await request<FriendsView>(path, action);
    if (turn === this.#latest) this.view = view;
    return view;
  }
}

function rank({ bond, isOnline }: Person): number {
  return ORDER.indexOf(bond === 'friend' ? (isOnline ? 'online' : 'offline') : bond);
}

export const friends = new Friends();
