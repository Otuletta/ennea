import type {
  Award,
  Command,
  ContestView,
  Mode,
  PlayerId,
  RoomEvent,
  RoomRejection,
  Square,
  Standing,
  TeamId,
  TeamView,
} from '@sudoku/model';

import { CELLS, blockOf, cellsOf, columnOf, rowOf } from '../play/cells';
import { Play, type Phase } from '../play/play.svelte';
import { TRAITS } from './modes';
import type { Teams } from './teams';

const AIM_INTERVAL = 90;

export interface Spark {
  id: number;
  kind: 'glint' | 'award' | 'ping';
  cell: number;
  tint: string;
  name: string;
  award: Award | null;
}

export interface BlockState {
  owner: TeamId | null;
  leader: TeamId | null;
}

export interface MatchLink {
  readonly you: PlayerId;
  readonly mode: Mode;
  readonly teams: Teams;
  now(): number;
  send(command: Command): void;
}

export class Match extends Play {
  readonly #link: MatchLink;
  #contest = $state.raw() as ContestView;
  #now = $state(0);
  #frozenAt = $state(0);
  #sparkCount = 0;
  #aimTimer: ReturnType<typeof setTimeout> | null = null;
  #aimedAt = 0;

  standings = $state.raw<Standing[] | null>(null);
  sawFinish = false;
  #inFlight = $state.raw<ReadonlyMap<number, number>>(new Map());
  aims = $state.raw<ReadonlyMap<PlayerId, number>>(new Map());
  sparks = $state.raw<Spark[]>([]);

  readonly board: Square[] = $derived(this.#contest.board);
  readonly untilStart = $derived(Math.max(0, this.#contest.startsAt - this.#now));
  readonly seconds = $derived(Math.floor(Math.max(0, this.#now - this.#contest.startsAt) / 1000));
  readonly frozenFor = $derived(Math.max(0, (this.#contest.frozenUntil ?? 0) - this.#now));
  readonly thawed = $derived.by(() => {
    if (this.frozenFor === 0) return 1;
    return Math.max(0, 1 - this.frozenFor / (this.#contest.frozenUntil! - this.#frozenAt));
  });
  readonly phase: Phase = $derived.by(() => {
    if (this.standings) return this.standings[0]?.team === this.mine?.team ? 'solved' : 'over';
    if (this.untilStart > 0) return 'hidden';
    return this.mine?.eliminated ? 'over' : 'playing';
  });
  readonly mine = $derived.by(() => {
    const team = this.#link.teams.mine?.team;
    return this.#contest.teams.find((side) => side.team === team);
  });
  readonly ranking: TeamView[] = $derived(
    this.#contest.teams.toSorted((a, b) => gap(a, b) || a.mistakes - b.mistakes),
  );
  readonly place = $derived.by(() => {
    const { mine } = this;
    return mine ? this.ranking.filter((side) => gap(side, mine) < 0).length + 1 : 0;
  });
  readonly lead = $derived.by(() => {
    const rivals = this.#contest.teams.filter((side) => side !== this.mine);
    return (this.mine?.points ?? 0) - Math.max(0, ...rivals.map(({ points }) => points));
  });
  readonly pull = $derived.by(() => {
    const rope = this.#contest.rope ?? Infinity;
    return Math.min(1, Math.max(-1, this.lead / rope));
  });
  readonly untilCut = $derived(
    this.#contest.nextCut === null ? null : Math.max(0, this.#contest.nextCut - this.#now),
  );
  readonly isInDanger = $derived.by(() => {
    const { mine } = this;
    if (!mine || mine.eliminated) return false;
    const rivals = this.ranking.filter(
      (side) => side !== mine && !side.eliminated && !side.forfeited,
    );
    return rivals.length > 0 && rivals.every((side) => gap(side, mine) < 0);
  });
  readonly blocks: BlockState[] = $derived.by(() => {
    const { blocks, teams } = this.#contest;
    return (blocks ?? []).map((owner, block) => {
      const counts = teams
        .map(({ team, solved }) => ({
          team,
          count: solved.filter((cell) => blockOf(cell) === block).length,
        }))
        .sort((a, b) => b.count - a.count);
      const [first, second] = counts;
      const isAhead = first !== undefined && first.count > (second?.count ?? 0);
      return { owner, leader: isAhead ? first.team : null };
    });
  });
  readonly #owners = $derived.by(() => {
    const owners = new Map<number, string>();
    const { sharesBoard, hasRivals } = TRAITS[this.#link.mode];
    if (!sharesBoard || !hasRivals) return owners;
    for (const { team, solved } of this.#contest.teams) {
      const side = this.#link.teams.of(team);
      if (side && !side.isMine) solved.forEach((cell) => owners.set(cell, side.tint));
    }
    return owners;
  });

  constructor(link: MatchLink, contest: ContestView, standings: Standing[] | null) {
    super();
    this.#link = link;
    this.#contest = contest;
    this.#now = link.now();
    this.#frozenAt = this.#now;
    this.standings = standings;
    this.deal();
  }

  get startsAt(): number {
    return this.#contest.startsAt;
  }

  tick(): void {
    if (this.standings) return;
    const wasWaiting = this.untilStart > 0;
    this.#now = this.#link.now();
    if (wasWaiting && this.untilStart === 0) this.deal();
  }

  update(contest: ContestView, standings: Standing[] | null, events: RoomEvent[]): void {
    const mistakes = this.mine?.mistakes;
    if (contest.frozenUntil !== this.#contest.frozenUntil) this.#frozenAt = this.#link.now();
    this.#contest = contest;
    if (this.mine?.mistakes !== mistakes) this.#forgetInFlight();
    this.sawFinish ||= events.some(({ type }) => type === 'finished');
    this.standings = standings;
    this.tick();
    events.forEach((event) => this.react(event));
  }

  react(event: RoomEvent): void {
    switch (event.type) {
      case 'cellSolved':
        this.#show(event);
        break;
      case 'mistakeMade':
        if (event.player === this.#link.you) this.mistakes += 1;
        break;
      case 'aimed':
        if (event.player === this.#link.you) break;
        this.aims = new Map(this.aims).set(event.player, event.cell);
        break;
      case 'pinged':
        this.#spark('ping', event.cell, event.player);
        break;
      case 'finished':
        this.#forgetInFlight();
        this.light(this.selected, this.phase === 'solved' ? CELLS : [], true);
        break;
    }
  }

  refuse({ reason }: RoomRejection): void {
    if (reason !== 'cellTaken') this.#forgetInFlight();
    if (reason === 'frozen' || reason === 'cellTaken') this.refusals += 1;
  }

  override tintOf(cell: number): string | null {
    return this.#owners.get(cell) ?? null;
  }

  override select(cell: number): void {
    super.select(cell);
    this.#announceAim();
  }

  enter(digit: number, asNote = this.noting): void {
    this.digit = digit;
    if (this.isSettled(this.selected)) return;
    if (asNote) {
      this.#link.send({ type: 'toggleNotes', cells: [this.selected], digit });
    } else if (this.frozenFor > 0) {
      this.refusals += 1;
    } else if (this.#inFlight.get(this.selected) !== digit && !this.completed.has(digit)) {
      this.#inFlight = new Map(this.#inFlight).set(this.selected, digit);
      this.#link.send({ type: 'place', cell: this.selected, digit });
    }
  }

  ping(): void {
    this.#link.send({ type: 'ping', cell: this.selected });
  }

  endSpark(id: number): void {
    this.sparks = this.sparks.filter((spark) => spark.id !== id);
  }

  resume(): void {
    const unsettled = [...this.#inFlight].filter(([cell]) => !this.isSettled(cell));
    this.#inFlight = new Map(unsettled);
    for (const [cell, digit] of unsettled) this.#link.send({ type: 'place', cell, digit });
  }

  protected override findGhosts(): ReadonlyMap<number, number> {
    return this.#inFlight;
  }

  #show({ player, team, cell, digit, award }: RoomEvent & { type: 'cellSolved' }): void {
    const isOwn = player === this.#link.you;
    const isMine = team === this.#link.teams.mine?.team;
    this.#inFlight = new Map([...this.#inFlight].filter(([other]) => other !== cell));
    if (isOwn && digit !== null && this.selected === cell) this.digit = digit;

    if (digit !== null) this.light(cell, this.#completedBy(cell, digit));
    if (isMine && award) this.#spark('award', cell, player, award);
    else if (!isOwn) this.#spark('glint', cell, player);
  }

  #forgetInFlight(): void {
    this.#inFlight = new Map();
  }

  #completedBy(cell: number, digit: number): number[] {
    const houses = [
      cellsOf({ kind: 'row', index: rowOf(cell) }),
      cellsOf({ kind: 'column', index: columnOf(cell) }),
      cellsOf({ kind: 'block', index: blockOf(cell) }),
      CELLS.filter((other) => this.digitAt(other) === digit),
    ];
    return houses
      .filter((house) => house.length === 9 && house.every((other) => this.isSettled(other)))
      .flat();
  }

  #spark(kind: Spark['kind'], cell: number, player: PlayerId, award: Award | null = null): void {
    this.#sparkCount += 1;
    const { teams } = this.#link;
    const [tint, name] = [teams.tintOfPlayer(player), teams.nameOf(player)];
    this.sparks = [...this.sparks, { id: this.#sparkCount, kind, cell, tint, name, award }];
  }

  #announceAim(): void {
    if (this.#link.teams.mates.length === 0 || this.#aimTimer) return;
    const wait = Math.max(0, this.#aimedAt + AIM_INTERVAL - Date.now());
    this.#aimTimer = setTimeout(() => {
      this.#aimTimer = null;
      this.#aimedAt = Date.now();
      this.#link.send({ type: 'aim', cell: this.selected });
    }, wait);
  }
}

function gap(a: TeamView, b: TeamView): number {
  return (
    Number(a.forfeited) - Number(b.forfeited) ||
    Number(a.eliminated) - Number(b.eliminated) ||
    b.points - a.points ||
    b.solved.length - a.solved.length
  );
}
