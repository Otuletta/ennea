import type {
  Command,
  ContestView,
  MemberView,
  Mode,
  Player,
  PlayerId,
  RoomEvent,
  RoomRejection,
  Score,
  Square,
  Standing,
  TeamId,
  TeamView,
} from '@sudoku/model';

import { CELLS, blockOf, cellsOf, columnOf, rowOf } from '../play/cells';
import { Play, type Phase } from '../play/play.svelte';
import { sound } from '../sound/sound.svelte';
import { penOf, washOf } from './colors';
import { Arsenal } from './arsenal.svelte';
import { TRAITS } from './modes';
import { OWN_COLOR, type Teams } from './teams';

const AIM_INTERVAL = 90;
const HOLDS_BACK = new Set<RoomRejection['reason']>([
  'frozen',
  'locked',
  'cellTaken',
  'noPower',
  'wrongTarget',
]);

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
  #aimTimer: ReturnType<typeof setTimeout> | null = null;
  #aimedAt = 0;
  #wasCut = false;

  readonly arsenal: Arsenal | null;

  standings = $state.raw<Standing[] | null>(null);
  sawFinish = false;
  #inFlight = $state.raw<ReadonlyMap<number, number>>(new Map());
  aims = $state.raw<ReadonlyMap<PlayerId, number>>(new Map());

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
  readonly ranking: TeamView[] = $derived(this.#contest.teams);
  readonly score: Score = $derived(this.#contest.score);
  readonly members: MemberView[] = $derived(this.#contest.members);
  readonly place = $derived(this.mine?.place ?? 0);
  readonly lead = $derived.by(() => {
    const rivals = this.#contest.teams.filter((side) => side !== this.mine);
    return (this.mine?.points ?? 0) - Math.max(0, ...rivals.map(({ points }) => points));
  });
  readonly pull = $derived.by(() => {
    const rope = this.#contest.rope ?? Infinity;
    return Math.min(1, Math.max(-1, this.lead / rope));
  });
  readonly blockCounts = $derived.by(() => {
    const counts = new Map<TeamId, number>();
    for (const owner of this.#contest.blocks ?? []) {
      if (owner !== null) counts.set(owner, (counts.get(owner) ?? 0) + 1);
    }
    return counts;
  });
  readonly untilCut = $derived(
    this.#contest.nextCut === null ? null : Math.max(0, this.#contest.nextCut - this.#now),
  );
  readonly untilEnd = $derived.by(() => {
    const { startsAt, endsAt } = this.#contest;
    return endsAt === null ? null : Math.max(0, endsAt - Math.max(this.#now, startsAt));
  });
  readonly timeLeft = $derived.by(() => {
    const { startsAt, endsAt } = this.#contest;
    return endsAt === null ? 1 : this.untilEnd! / (endsAt - startsAt);
  });
  readonly isInDanger = $derived.by(() => {
    const { mine } = this;
    if (!mine || mine.eliminated) return false;
    const rivals = this.ranking.filter(
      (side) => side !== mine && !side.eliminated && !side.forfeited,
    );
    return rivals.length > 0 && rivals.every((side) => side.place < mine.place);
  });
  readonly #colors = $derived.by(() => {
    const { mode, teams, you } = this.#link;
    const colors = new Map<number, number>();
    if (TRAITS[mode].sharesBoard && TRAITS[mode].hasRivals) {
      for (const { team, solved } of this.#contest.teams) {
        solved.forEach((cell) => colors.set(cell, teams.of(team)?.color ?? OWN_COLOR));
      }
      return colors;
    }
    for (const { player, solved } of this.members) {
      if (player !== you) solved.forEach((cell) => colors.set(cell, teams.colorOfPlayer(player)));
    }
    return colors;
  });

  constructor(link: MatchLink, contest: ContestView, standings: Standing[] | null) {
    super();
    this.#link = link;
    this.#contest = contest;
    this.#now = link.now();
    this.#frozenAt = this.#now;
    this.standings = standings;
    this.arsenal = contest.powers && new Arsenal(this, link);
    this.deal();
  }

  get contest(): ContestView {
    return this.#contest;
  }

  get now(): number {
    return this.#now;
  }

  get startsAt(): number {
    return this.#contest.startsAt;
  }

  pointsOf({ id, team }: Player): number {
    const member = this.members.find(({ player }) => player === id);
    return (member ?? this.ranking.find((side) => side.team === team))?.points ?? 0;
  }

  tick(): void {
    if (this.standings) return;
    const wasWaiting = this.untilStart > 0;
    this.#now = this.#link.now();
    if (!wasWaiting || this.untilStart > 0) return;
    this.deal();
    sound.play('go');
  }

  update(contest: ContestView, standings: Standing[] | null, events: RoomEvent[]): void {
    const before = this.#contest;
    const mistakes = this.mine?.mistakes;
    if (contest.frozenUntil !== this.#contest.frozenUntil) this.#frozenAt = this.#link.now();
    this.#contest = contest;
    if (this.mine?.mistakes !== mistakes) this.#forgetInFlight();
    this.sawFinish ||= events.some(({ type }) => type === 'finished');
    this.standings = standings;
    this.tick();
    for (const event of events) {
      this.react(event);
      this.arsenal?.react(event, before);
    }
  }

  react(event: RoomEvent): void {
    switch (event.type) {
      case 'cellSolved':
        this.#show(event);
        break;
      case 'mistakeMade':
        if (event.player !== this.#link.you) break;
        this.mistakes += 1;
        sound.play('wrong');
        if (event.frozenUntil !== null && !this.arsenal) sound.play('freeze', undefined, 0.1);
        break;
      case 'aimed':
        if (event.player === this.#link.you) break;
        this.aims = new Map(this.aims).set(event.player, event.cell);
        break;
      case 'pinged':
        sound.play(event.player === this.#link.you ? 'turn' : 'message');
        this.sparks.add({
          kind: 'ping',
          cell: event.cell,
          color: this.#link.teams.colorOfPlayer(event.player),
        });
        break;
      case 'teamsCut':
        if (!event.teams.includes(this.mine?.team ?? -1)) break;
        this.#wasCut = true;
        sound.play('lose', undefined, 0.35);
        break;
      case 'finished':
        this.#forgetInFlight();
        this.light(this.selected, this.phase === 'solved' ? CELLS : [], true);
        if (!this.#wasCut) sound.play(this.phase === 'solved' ? 'win' : 'lose', undefined, 0.35);
        break;
    }
  }

  turnDown({ reason }: RoomRejection): void {
    if (reason !== 'cellTaken') this.#forgetInFlight();
    if (HOLDS_BACK.has(reason)) this.refuse();
  }

  override inkOf(cell: number): string | null {
    const color = this.#colors.get(cell);
    return color === undefined ? null : penOf(color);
  }

  override washOf(cell: number): string | null {
    const color = this.#washColorOf(cell);
    return color === undefined ? null : washOf(color);
  }

  override select(cell: number): void {
    super.select(cell);
    this.#announceAim();
  }

  enter(digit: number, asNote = this.noting): void {
    if (this.isSettled(this.selected)) return;
    if (asNote) {
      this.#link.send({ type: 'toggleNotes', cells: [this.selected], digit });
    } else if (this.frozenFor > 0 || this.#isLocked(this.selected)) {
      this.refuse();
    } else if (this.#inFlight.get(this.selected) !== digit && !this.completed.has(digit)) {
      this.#inFlight = new Map(this.#inFlight).set(this.selected, digit);
      this.#link.send({ type: 'place', cell: this.selected, digit });
    }
  }

  ping(): void {
    this.#link.send({ type: 'ping', cell: this.selected });
  }

  resume(): void {
    const unsettled = [...this.#inFlight].filter(([cell]) => !this.isSettled(cell));
    this.#inFlight = new Map(unsettled);
    for (const [cell, digit] of unsettled) this.#link.send({ type: 'place', cell, digit });
  }

  override isCovered(cell: number): boolean {
    return this.phase === 'playing' && blockOf(cell) === (this.arsenal?.foggedBlock ?? null);
  }

  override writtenAt(cell: number): number | null {
    return this.arsenal?.writing.get(cell) ?? null;
  }

  override captionOf(cell: number): string | null {
    return this.phase === 'playing' ? (this.arsenal?.captionOf(cell) ?? null) : null;
  }

  #isLocked(cell: number): boolean {
    return blockOf(cell) === (this.arsenal?.lockedBlock ?? null);
  }

  protected override findDarkness(): boolean {
    return this.phase === 'playing' && (this.arsenal?.isDark ?? false);
  }

  protected override findGhosts(): ReadonlyMap<number, number> {
    return this.#inFlight;
  }

  #show({ player, team, cell, digit, award, by }: RoomEvent & { type: 'cellSolved' }): void {
    const isOwn = player === this.#link.you;
    const isMine = team === this.#link.teams.mine?.team;
    this.#inFlight = new Map([...this.#inFlight].filter(([other]) => other !== cell));
    const completed = digit === null ? [] : this.#completedBy(cell, digit);
    this.light(cell, completed);
    if (digit !== null && isMine && by === null) {
      if (!isOwn) sound.play('matePlaces', { digit });
      else if (completed.length > 0) sound.play('complete', { digit });
      else sound.play('place', { digit, streak: award?.multiplier });
    }
    const color = this.#link.teams.colorOfPlayer(player);
    if (isMine && award) this.sparks.add({ kind: 'award', cell, color, award });
    else if (!isOwn) this.sparks.add({ kind: 'glint', cell, color });
  }

  #washColorOf(cell: number): number | undefined {
    if (this.#link.mode === 'conquest') return this.#colors.get(cell);
    const owner = this.#contest.blocks?.[blockOf(cell)] ?? null;
    return owner === null ? undefined : this.#link.teams.of(owner)?.color;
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
