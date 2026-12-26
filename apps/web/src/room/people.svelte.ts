import type { Acquaintance, ClientMessage, PlayerId, ReportReason } from '@sudoku/model';

export type PeopleView = 'list' | 'person' | 'report' | 'kick';
export type ReportState = 'sending' | 'sent' | 'failed';

export class People {
  readonly #send: (message: ClientMessage) => void;
  #cameFromList = false;
  #bonds = $state.raw<ReadonlyMap<PlayerId, Acquaintance>>(new Map());
  #reports = $state.raw<ReadonlyMap<PlayerId, ReportState>>(new Map());

  view = $state<PeopleView | null>(null);
  chosen = $state<PlayerId>(0);

  constructor(send: (message: ClientMessage) => void) {
    this.#send = send;
  }

  get canGoBack(): boolean {
    return this.view === 'person' ? this.#cameFromList : this.view !== 'list';
  }

  bondWith(player: PlayerId): Acquaintance | undefined {
    return this.#bonds.get(player);
  }

  reportOf(player: PlayerId): ReportState | undefined {
    return this.#reports.get(player);
  }

  list(): void {
    this.view = 'list';
  }

  look(player: PlayerId): void {
    this.#cameFromList = this.view === 'list';
    this.chosen = player;
    this.view = 'person';
    this.#send({ type: 'meet', player });
  }

  back(): void {
    this.view = this.view === 'person' ? 'list' : 'person';
  }

  close(): void {
    this.view = null;
  }

  befriend(player: PlayerId): void {
    this.#send({ type: 'befriend', player });
  }

  report(player: PlayerId, reason: ReportReason, details: string): void {
    this.#reports = new Map(this.#reports).set(player, 'sending');
    this.#send({ type: 'report', player, reason, details });
  }

  learnBond(player: PlayerId, bond: Acquaintance): void {
    this.#bonds = new Map(this.#bonds).set(player, bond);
  }

  learnReport(player: PlayerId, isSent: boolean): void {
    this.#reports = new Map(this.#reports).set(player, isSent ? 'sent' : 'failed');
  }

  lose(): void {
    const unanswered = [...this.#reports].filter(([, state]) => state === 'sending');
    for (const [player] of unanswered) this.learnReport(player, false);
  }
}
