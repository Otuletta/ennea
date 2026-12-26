import { FRIEND_NUMBER_LENGTH, type FriendAction, type Person } from '@sudoku/model';

import { CodeEntry } from '../../components/code-entry.svelte';
import { friends } from '../../friends/friends.svelte';
import { Week } from '../../friends/week.svelte';
import { RequestFailed } from '../../network/request';
import { text } from '../../text/es';
import { weekText } from '../../text/week';

const NOT_FOUND = 404;

export class FriendDesk {
  readonly entry = new CodeEntry(FRIEND_NUMBER_LENGTH);
  readonly week = new Week();
  isAdding = $state(false);
  isBusy = $state(false);
  problem = $state('');
  #isComparing = $state(false);
  #isRemoving = $state(false);
  #isFromLink = $state(false);
  #news = $state('');
  #chosen = $state<string | null>(null);

  readonly person = $derived(friends.people.find(({ id }) => id === this.#chosen) ?? null);
  readonly step = $derived.by(() => {
    if (this.isAdding) return 'adding';
    if (this.#isComparing) return 'week';
    if (!this.person) return 'list';
    return this.#isRemoving ? 'removing' : this.person.bond;
  });
  readonly message = $derived.by(() => {
    if (this.problem) return this.problem;
    if (this.isAdding) return this.#isFromLink ? text.fromLink : text.typeTheirs;
    if (this.#isComparing) return this.#aboutWeek();
    if (!this.person) return this.#news;
    const name = nameOf(this.person);
    return this.#isRemoving ? text.askRemove(name) : text.aboutPerson(this.person, name);
  });

  choose({ id }: Person): void {
    const isSame = id === this.#chosen;
    this.close();
    if (!isSame) this.#chosen = id;
  }

  add(number = ''): void {
    this.close();
    this.isAdding = true;
    this.#isFromLink = number !== '';
    this.entry.code = number;
  }

  compare(): void {
    this.close();
    this.#isComparing = true;
  }

  back(): void {
    if (this.#isRemoving) this.#isRemoving = false;
    else this.close();
  }

  close(): void {
    this.entry.close();
    this.isAdding = false;
    this.problem = '';
    this.#isComparing = false;
    this.#isRemoving = false;
    this.#news = '';
    this.#chosen = null;
  }

  async ask(): Promise<void> {
    const number = this.entry.code;
    if (!this.entry.isComplete) return;
    if (number === friends.view?.number) {
      this.problem = text.numberIsYours;
      return;
    }
    const known = new Map(friends.people.map(({ id, bond }) => [id, bond]));
    const people = await this.#attempt({ type: 'ask', number });
    if (!people) return;
    const added = people.find(({ id, bond }) => known.get(id) !== bond);
    this.close();
    if (!added) this.#news = text.alreadyAdded;
    else if (added.bond === 'friend') this.#news = text.nowFriends(nameOf(added));
    else this.#news = text.requestSent(nameOf(added));
  }

  async accept(person: Person): Promise<void> {
    if (!(await this.#attempt({ type: 'accept', person: person.id }))) return;
    this.close();
    this.#news = text.nowFriends(nameOf(person));
  }

  async decline({ id }: Person): Promise<void> {
    if (await this.#attempt({ type: 'decline', person: id })) this.close();
  }

  startRemoving(): void {
    this.#isRemoving = true;
  }

  async remove({ id }: Person): Promise<void> {
    if (await this.#attempt({ type: 'remove', person: id })) this.close();
  }

  #aboutWeek(): string {
    if (this.week.hasFailed) return text.notOpened;
    return this.week.view ? weekText.advice(this.week.view, Date.now()) : '';
  }

  async #attempt(action: FriendAction): Promise<Person[] | null> {
    if (this.isBusy) return null;
    this.isBusy = true;
    this.problem = '';
    try {
      return await friends.act(action);
    } catch (error) {
      const isUnknown = error instanceof RequestFailed && error.status === NOT_FOUND;
      this.problem = isUnknown ? text.numberUnknown : text.notOpened;
      return null;
    } finally {
      this.isBusy = false;
    }
  }
}

function nameOf({ name }: Person): string {
  return name || text.nameless;
}
