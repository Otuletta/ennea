import type {
  Boost,
  ContestView,
  HandView,
  Hazard,
  PlayerId,
  PowersView,
  RoomEvent,
  Square,
  TeamId,
  Trouble,
} from '@sudoku/model';

import { Cues, type Lost } from '../effects/cues';
import { WRITING, writtenAt } from '../effects/writing';
import { CELLS, blockOf } from '../play/cells';
import { BOOSTS, HAZARDS, RESCUE, powersText as text, type Description } from '../text';
import type { MatchLink } from './match.svelte';

export interface News {
  id: number;
  power: Boost | Hazard | 'golden';
  title: string;
  detail: string;
  by?: string;
}

export interface Target {
  player: PlayerId;
  name: string;
  color: number;
  detail: string;
  isReachable: boolean;
}

export interface Battlefield {
  readonly contest: ContestView;
  readonly now: number;
  readonly selected: number;
  readonly hasBlanks: boolean;
  isSettled(cell: number): boolean;
}

export type Ailment = Trouble['type'] | 'freeze';
export type Usage = 'used' | 'aiming' | 'empty';

type Reach = Pick<Target, 'detail' | 'isReachable'>;
type Happening<Type extends RoomEvent['type']> = RoomEvent & { type: Type };

const NEEDS_TARGET = new Set<Boost>(['counterattack', 'theft']);
const LASTS_UNTIL_USED = new Set<Boost>(['shield', 'mirror', 'domino']);

export class Arsenal {
  readonly cues = new Cues();
  readonly #field: Battlefield;
  readonly #link: MatchLink;
  #newsCount = 0;
  #lastSolved: number | null = null;
  #loot: PlayerId | null = null;
  #knowsGolden = false;
  #writingTimer: ReturnType<typeof setTimeout> | undefined;

  news = $state.raw<News | null>(null);
  writing = $state.raw<ReadonlyMap<number, number>>(new Map());
  sender = $state.raw<string | null>(null);

  readonly #view: PowersView = $derived.by(() => this.#field.contest.powers!);
  readonly deck = $derived(this.#view.deck);
  readonly golden = $derived(this.#view.golden);
  readonly #hands = $derived(new Map(this.#view.hands.map((hand) => [hand.player, hand])));
  readonly hand = $derived.by(() => this.#hands.get(this.#link.you) ?? null);
  readonly held = $derived(this.hand?.held ?? null);
  readonly armed = $derived(this.hand?.armed ?? []);
  readonly spotlight = $derived(this.hand?.spotlight ?? null);
  readonly trouble = $derived.by(() => this.hand && activeTrouble(this.hand, this.#field.now));
  readonly feverLeft = $derived.by(() =>
    Math.max(0, (this.hand?.feverUntil ?? 0) - this.#field.now),
  );
  readonly isMarked = $derived(
    this.trouble !== null || this.feverLeft > 0 || this.armed.length > 0,
  );
  readonly isDark = $derived(this.trouble?.type === 'blackout');
  readonly foggedBlock = $derived(this.trouble?.type === 'fog' ? this.trouble.block : null);
  readonly lockedBlock = $derived(this.trouble?.type === 'lock' ? this.trouble.block : null);
  readonly bomb = $derived(this.trouble?.type === 'bomb' ? this.trouble.cell : null);
  readonly untilRelief = $derived.by(() => {
    const { trouble } = this;
    return trouble && 'until' in trouble ? Math.max(0, trouble.until - this.#field.now) : 0;
  });

  readonly targets: Target[] = $derived.by(() => {
    const { held } = this;
    if (!held || !NEEDS_TARGET.has(held)) return [];
    const { teams, you } = this.#link;
    return teams.sides
      .filter(({ team, isMine }) => !this.#isOut(team) && !(isMine && held === 'theft'))
      .flatMap(({ isMine, players }) =>
        players.flatMap(({ id, name, presence }) => {
          const hand = this.#hands.get(id);
          if (id === you || presence !== 'online' || !hand) return [];
          const reach = held === 'theft' ? this.#purseOf(hand) : this.#healthOf(hand, isMine);
          return [{ player: id, name, color: teams.colorOfPlayer(id), ...reach }];
        }),
      )
      .sort((a, b) => Number(b.isReachable) - Number(a.isReachable));
  });

  constructor(field: Battlefield, link: MatchLink) {
    this.#field = field;
    this.#link = link;
  }

  ailmentOf(players: readonly PlayerId[]): Ailment | null {
    for (const player of players) {
      const hand = this.#hands.get(player);
      if (!hand) continue;
      const trouble = activeTrouble(hand, this.#field.now);
      if (trouble) return trouble.type;
      if ((hand.frozenUntil ?? 0) > this.#field.now) return 'freeze';
    }
    return null;
  }

  captionOf(cell: number): string | null {
    const block = blockOf(cell);
    if (block === this.foggedBlock) return text.fogCell;
    if (block === this.lockedBlock) return text.lockedCell;
    if (cell === this.bomb) return text.bombCell;
    if (cell === this.spotlight) return text.spotlitCell;
    return cell === this.golden ? text.goldenCell : null;
  }

  describe(boost: Boost): Description {
    const helps = boost === 'counterattack' && this.#link.teams.sides.length === 1;
    return helps ? RESCUE : BOOSTS[boost];
  }

  use(): Usage {
    const { held } = this;
    if (!held) return 'empty';
    if (LASTS_UNTIL_USED.has(held) && this.armed.includes(held)) {
      this.#tell(held, BOOSTS[held].name, text.armedAlready);
      return 'used';
    }
    if (NEEDS_TARGET.has(held)) {
      const [only, ...others] = this.targets.filter(({ isReachable }) => isReachable);
      if (!only || others.length > 0) return 'aiming';
      this.aim(only.player);
      return 'used';
    }
    if (held === 'wildcard' && this.#field.isSettled(this.#field.selected)) {
      this.#tell(held, BOOSTS[held].name, text.pickEmptyCell);
      return 'used';
    }
    if (held === 'autoNotes' && !this.#field.hasBlanks) {
      this.#tell(held, BOOSTS[held].name, text.notedAlready);
      return 'used';
    }
    this.#link.send({ type: 'usePower', cell: this.#field.selected });
    return 'used';
  }

  aim(player: PlayerId): void {
    this.#link.send({ type: 'usePower', player });
  }

  endNews(id: number): void {
    if (this.news?.id === id) this.news = null;
  }

  react(event: RoomEvent, before: ContestView): void {
    switch (event.type) {
      case 'cellSolved':
        this.#solve(event, before);
        break;
      case 'mistakeMade':
        if (event.player !== this.#link.you || event.frozenUntil === null) break;
        this.cues.give({
          kind: this.#troubleIn(before) === 'thinIce' ? 'crack' : 'freeze',
          cell: this.#field.selected,
        });
        break;
      case 'punished':
        this.#punish(event, before);
        break;
      case 'relieved':
        this.#relieve(event.player, before);
        break;
      case 'cellsLost':
        this.#lose(event, before);
        break;
      case 'powerGained':
        this.#gain(event.player, event.boost);
        break;
      case 'powerUsed':
        this.#watch(event, before);
        break;
      case 'powerBlocked':
        this.#block(event);
        break;
      case 'goldenMoved':
        if (event.cell === null || this.#knowsGolden) break;
        this.#knowsGolden = true;
        this.#tell('golden', text.golden, text.goldenDetail);
        break;
      case 'goldenTaken':
        this.cues.give({ kind: 'gold', cell: event.cell });
        if (event.player !== this.#link.you) {
          const name = this.#link.teams.nameOf(event.player);
          this.#tell('golden', text.golden, text.goldenGoesTo(name));
        }
        break;
    }
  }

  #solve(
    { player, team, cell, digit, award, by }: Happening<'cellSolved'>,
    before: ContestView,
  ): void {
    const isOwn = player === this.#link.you;
    if (by === 'domino' && this.#lastSolved !== null && team === this.#mine) {
      this.cues.give({ kind: 'topple', from: this.#lastSolved, cell });
    } else if (by === 'reveal' && team === this.#mine) {
      this.cues.give({ kind: by, cell });
    } else if (by === 'wildcard' && team === this.#mine) {
      this.cues.give({ kind: by, cell, mark: String(digit) });
    } else if (isOwn && !award && this.#troubleIn(before) === 'debt') {
      this.cues.give({ kind: 'toll', cell });
    }
    if (isOwn && award && this.feverLeft > 0) this.cues.give({ kind: 'double', cell });
    if (isOwn) this.#lastSolved = cell;
  }

  #punish({ player, hazard, from }: Happening<'punished'>, before: ContestView): void {
    const { you, teams } = this.#link;
    if (from !== null && (from === you || player === you)) {
      this.cues.give({
        kind: 'fly',
        power: hazard,
        from: from === you ? 'board' : { player: from },
        to: player === you ? 'board' : { player },
        isShot: from === you,
      });
    }
    if (player !== you) return;
    this.cues.give({
      kind: 'strike',
      hazard,
      from: from === null ? 'nobody' : from === you ? 'you' : 'rival',
    });
    const { name, detail } = HAZARDS[hazard];
    this.sender = from === null || from === you ? null : teams.nameOf(from);
    this.#tell(
      hazard,
      name,
      detail,
      this.sender ? `${text.sentBy(this.sender, hazard)}.` : undefined,
    );
    if (hazard === 'amnesia') this.cues.give({ kind: 'forget', lost: this.#notesLost(before) });
  }

  #relieve(player: PlayerId, before: ContestView): void {
    if (player !== this.#link.you) return;
    const trouble = before.powers?.hands.find((hand) => hand.player === player)?.trouble;
    if (trouble?.type === 'burn') this.cues.give({ kind: 'douse' });
    if (trouble?.type === 'bomb') {
      this.cues.give({ kind: 'defuse', cell: trouble.cell });
      this.#tell('bomb', HAZARDS.bomb.name, text.defused);
    }
  }

  #lose({ player, team, cells, to }: Happening<'cellsLost'>, before: ContestView): void {
    const isOwn = player === this.#link.you;
    const isHere = team === this.#mine || cells.some((cell) => isFilled(before.board[cell]!));
    if (!isHere) return;
    const lost = cells.map((cell) => ({ cell, marks: marksOf(before.board[cell]!) }));
    if (to === 'burn') {
      this.cues.give({ kind: 'burn', lost });
      return;
    }
    const trouble = before.powers?.hands.find((hand) => hand.player === player)?.trouble;
    const cell = trouble?.type === 'bomb' ? trouble.cell : cells[0]!;
    this.cues.give({ kind: 'explode', cell, lost, isOwn });
    if (isOwn) this.#tell('bomb', HAZARDS.bomb.name, text.exploded);
  }

  #gain(player: PlayerId, boost: Boost): void {
    if (player !== this.#link.you) return;
    const cell = this.#lastSolved;
    const origin =
      this.#loot !== null ? { player: this.#loot } : cell === null ? 'board' : { cell };
    this.#loot = null;
    this.cues.give({ kind: 'fly', power: boost, from: origin, to: 'slot' });
    const { name, detail } = this.describe(boost);
    this.#tell(boost, name, detail);
  }

  #watch({ player, boost, target }: Happening<'powerUsed'>, before: ContestView): void {
    const { you, teams } = this.#link;
    if (boost === 'autoNotes' && this.#teamOf(player) === this.#mine) this.#write(before);
    if (player === you) {
      this.cues.give({ kind: 'use', power: boost });
      if (boost === 'blizzard') this.cues.give({ kind: 'blizzard' });
      if (boost === 'theft' && target !== null) this.#loot = target;
      return;
    }
    const name = teams.nameOf(player);
    if (boost === 'autoNotes' && this.#teamOf(player) === this.#mine) {
      this.#tell(boost, BOOSTS.autoNotes.name, text.notedByMate(name));
    }
    if (boost === 'blizzard' && this.#isFrozenSince(before)) {
      this.cues.give({ kind: 'blizzard' });
      this.#tell(boost, BOOSTS.blizzard.name, text.blizzardFrom(name));
    }
    if (target !== you) return;
    if (boost === 'counterattack' && this.#teamOf(player) === this.#mine) {
      this.#tell(boost, name, text.relievedByMate);
    }
    const stolen = before.powers?.hands.find((hand) => hand.player === you)?.held;
    if (boost === 'theft' && stolen && !this.held) {
      this.cues.give({ kind: 'fly', power: stolen, from: 'slot', to: { player } });
      this.#tell(boost, BOOSTS.theft.name, text.robbed(name));
    }
  }

  #block({ player, by, from }: Happening<'powerBlocked'>): void {
    const { you, teams } = this.#link;
    if (from === you) {
      this.#loot = null;
      this.#tell('mirror', BOOSTS.mirror.name, text.bounced(teams.nameOf(player)));
    }
    if (player !== you) return;
    this.cues.give({ kind: 'block', by });
    const detail = from === null ? text.shielded : text.reflected(teams.nameOf(from));
    this.#tell(by, BOOSTS[by].name, detail);
  }

  #tell(power: News['power'], title: string, detail: string, by?: string): void {
    this.#newsCount += 1;
    this.news = { id: this.#newsCount, power, title, detail, by };
  }

  #write(before: ContestView): void {
    const isBlank = ({ kind, value }: Square) => kind === 'notes' && value.length === 0;
    const { board } = this.#field.contest;
    const cells = CELLS.filter((cell) => isBlank(before.board[cell]!) && !isBlank(board[cell]!));
    if (cells.length === 0) return;
    this.writing = writtenAt(cells);
    clearTimeout(this.#writingTimer);
    this.#writingTimer = setTimeout(() => (this.writing = new Map()), WRITING * 1000);
    this.cues.give({ kind: 'write', cells: [...this.writing.keys()] });
  }

  #notesLost(before: ContestView): Lost[] {
    return CELLS.flatMap((cell) => {
      const square = before.board[cell]!;
      const now = this.#field.contest.board[cell]!;
      const isGone = square.kind === 'notes' && now.kind === 'notes' && now.value.length === 0;
      return isGone && square.value.length > 0 ? [{ cell, marks: marksOf(square) }] : [];
    });
  }

  #troubleIn({ powers }: ContestView): Trouble['type'] | null {
    const hand = powers?.hands.find(({ player }) => player === this.#link.you);
    return (hand && activeTrouble(hand, this.#field.now)?.type) ?? null;
  }

  #isFrozenSince(before: ContestView): boolean {
    const until = this.#field.contest.frozenUntil;
    return until !== null && until !== before.frozenUntil;
  }

  #purseOf({ held }: HandView): Reach {
    if (!held) return { isReachable: false, detail: text.emptyHanded };
    return { isReachable: true, detail: text.keeps(BOOSTS[held].name) };
  }

  #healthOf(hand: HandView, isMate: boolean): Reach {
    const { now } = this.#field;
    const isPunished = activeTrouble(hand, now) !== null || (hand.frozenUntil ?? 0) > now;
    if (isMate) return { isReachable: isPunished, detail: isPunished ? '' : text.unharmed };
    return { isReachable: !isPunished, detail: isPunished ? text.busy : '' };
  }

  get #mine(): TeamId | undefined {
    return this.#link.teams.mine?.team;
  }

  #teamOf(player: PlayerId): TeamId {
    const { sides } = this.#link.teams;
    return sides.find(({ players }) => players.some(({ id }) => id === player))?.team ?? -1;
  }

  #isOut(team: TeamId): boolean {
    const side = this.#field.contest.teams.find((view) => view.team === team);
    return !side || side.eliminated || side.forfeited;
  }
}

function activeTrouble({ trouble }: HandView, now: number): Trouble | null {
  return trouble && !('until' in trouble && trouble.until <= now) ? trouble : null;
}

const isFilled = ({ kind }: Square) => kind === 'filled';

const marksOf = ({ kind, value }: Square) =>
  kind === 'notes' ? value.map(String) : [String(value)];
