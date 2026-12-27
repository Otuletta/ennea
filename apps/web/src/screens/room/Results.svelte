<script lang="ts">
  import type { Snippet } from 'svelte';

  import type { PlayerId, Recap, Settings } from '@sudoku/model';

  import Page from '../../components/Page.svelte';
  import Pill from '../../components/Pill.svelte';
  import Tally from '../../components/Tally.svelte';
  import Figures from '../../components/Figures.svelte';
  import type { Figure } from '../../components/lineup';
  import { rise } from '../../components/transitions';
  import { layout } from '../../layout/layout.svelte';
  import { hasSystemKey } from '../../play/keyboard';
  import { tintOf } from '../../room/colors';
  import type { Match } from '../../room/match.svelte';
  import { TRAITS } from '../../room/modes';
  import type { Room } from '../../room/room.svelte';
  import { OWN_COLOR } from '../../room/teams';
  import { LEVELS, MODES, clock, numeral, text } from '../../text';
  import { transition } from '../../theme/transition';
  import ChatButton from './chat/ChatButton.svelte';
  import MatchReview from './MatchReview.svelte';
  import { describeOutcome } from './outcome';
  import Rematch from './Rematch.svelte';

  const STEPS = [1, 0.84, 0.72, 0.6, 0.5, 0.44];
  const WINNERS = 3;

  interface Row {
    id: number;
    figure: Figure;
    name: string;
    value: string;
    note: string;
    isAsking: boolean;
    look?: () => void;
  }

  interface Props {
    room: Room;
    match: Match;
    recap: Recap;
    panel?: Snippet;
    onleave: () => void;
    onsearch: (settings: Settings) => void;
  }

  let { room, match, recap, panel, onleave, onsearch }: Props = $props();

  const { mode, settings, teams } = $derived(room);
  const { isDecidedByPoints } = $derived(TRAITS[mode]);
  const standings = $derived(match.standings ?? []);
  const outcome = $derived(describeOutcome(room, match, standings));
  const total = $derived(match.board.filter(({ kind }) => kind !== 'given').length);
  const time = $derived(
    clock(
      Math.floor(
        Math.max(0, ...recap.teams.flatMap(({ solves }) => solves.map(({ at }) => at))) / 1000,
      ),
    ),
  );
  const earned = $derived.by(() => {
    const [first, second] = standings;
    const isMine = teams.of(first?.team ?? -1)?.isMine;
    const lead = (first?.points ?? 0) - (second?.points ?? 0);
    return isDecidedByPoints && isMine && second && lead > 0
      ? text.wonBy(lead)
      : text.total(match.score);
  });
  const cells = $derived(match.members.find(({ player }) => player === room.you)?.solved.length);
  const summary = $derived(cells === undefined ? [earned] : [earned, text.yourCells(cells)]);
  const wait = $derived(
    room.host && !room.isHost && room.access !== 'world' ? text.hostDecides(room.host.name) : '',
  );
  const detail = $derived.by(() => {
    if (layout.name === 'wide') return wait;
    return layout.isTurned ? '' : wait || `${earned}, ${time}`;
  });

  const rows = $derived(mode === 'coop' ? describeMates() : describeSides());
  const standing = $derived.by(() => {
    if (layout.isStacked) return layout.isTall && rows.length <= 4 ? rows.length : WINNERS;
    return rows.length > STEPS.length ? WINNERS : rows.length;
  });
  const size = $derived.by(() => {
    if (layout.isTall) return 250;
    if (layout.isStacked) return 210;
    if (layout.isTurned) return 220;
    return panel ? Math.min(400, 1040 / Math.max(3, standing)) : 400;
  });

  function describeSides(): Row[] {
    return standings.map(({ team, place, points, forfeited, eliminated }) => {
      const { name = '', color = OWN_COLOR, players = [], isMine = false } = teams.of(team) ?? {};
      const solved = match.ranking.find((side) => side.team === team)?.solved.length ?? 0;
      const ids = players.map(({ id }) => id);
      return {
        id: team,
        figure: {
          glyph: String(place),
          color: tintOf(color),
          look: forfeited ? 'faint' : undefined,
          lies: eliminated ? 1 : undefined,
        },
        name: isMine && players.length === 1 ? text.you : name,
        value: valueOf(team, solved, points),
        ...callOf(ids, forfeited ? text.gaveUp : eliminated ? text.eliminated : ''),
        look: isMine ? undefined : () => look(ids),
      };
    });
  }

  function describeMates(): Row[] {
    return match.members.map(({ player, points }, index) => ({
      id: player,
      figure: { glyph: String(index + 1), color: tintOf(teams.colorOfPlayer(player)) },
      name: player === room.you ? text.you : teams.nameOf(player),
      value: numeral(points),
      ...callOf([player], ''),
      look: player === room.you ? undefined : () => look([player]),
    }));
  }

  function callOf(players: PlayerId[], note: string): Pick<Row, 'note' | 'isAsking'> {
    const isAsking = players.some((player) => player !== room.you && room.isCalling(player));
    return { isAsking, note: isAsking ? text.wantsAnother : note };
  }

  function valueOf(team: number, solved: number, points: number): string {
    if (isDecidedByPoints) return numeral(points);
    if (mode === 'lines') return text.blocks(match.blockCounts.get(team) ?? 0);
    return text.progress(solved, total);
  }

  function look(players: PlayerId[]) {
    if (players.length === 1) room.openPerson(players[0]!);
    else room.togglePeople();
  }

  function review(isOpen: boolean) {
    transition('screen', () => (room.isReviewing = isOpen));
  }

  function closeReview(event: KeyboardEvent) {
    if (event.key === 'Escape' && !hasSystemKey(event) && room.isReviewing && !panel) review(false);
  }
</script>

<svelte:window onkeydown={closeReview} />

{#if room.isReviewing}
  <MatchReview {room} {match} {recap} {panel} onclose={() => review(false)} />
{:else}
  <Page
    kicker="{MODES[mode]}, {LEVELS[settings.level]}"
    title={outcome}
    {detail}
    exit={{ icon: 'leave', label: text.leaveRoom, act: onleave }}
    {panel}
  >
    {#snippet corner()}<ChatButton {room} />{/snippet}

    <ol
      class={{ beside: panel, long: rows.length > standing }}
      style:--standing={standing}
      style:--rest={rows.length - standing}
      style:--tiers={Math.max(4, Math.ceil((rows.length - standing) / 2))}
      aria-label={text.standings}
    >
      {#each rows as { id, figure, name, value, note, isAsking, look }, index (id)}
        {const isStanding = $derived(index < standing)}
        <li
          class={isStanding ? 'stand' : 'row'}
          in:rise={{ delay: index * 70, duration: 460, distance: 22 }}
        >
          <svelte:element
            this={look ? 'button' : 'div'}
            class="who"
            role={look ? undefined : 'presentation'}
            onclick={look}
          >
            <span class="figure">
              <Figures
                figures={[figure]}
                size={isStanding ? size * (mode === 'coop' ? 0.7 : STEPS[index]!) : 38}
              />
            </span>
            <b>{name}</b>
            <span class="value">{value}</span>
            <small class={{ asking: isAsking }}>{note}</small>
          </svelte:element>
        </li>
      {/each}
    </ol>

    {#snippet actions()}
      {#if !layout.isStacked}
        <Tally {time}>
          {#each summary as line (line)}<span>{line}</span>{/each}
        </Tally>
      {/if}
      {#if !panel}
        <Pill icon="replay" onclick={() => review(true)}>{text.review}</Pill>
        {#if room.access === 'world'}
          <Pill icon="online" onclick={() => onsearch(settings)}>{text.searchAnother}</Pill>
        {:else if room.isHost}
          <Pill
            icon="people"
            aria-label={text.backToRoom}
            onclick={() => room.send({ type: 'backToLobby' })}
          >
            {layout.name === 'wide' ? text.backToRoom : text.room}
          </Pill>
        {/if}
      {/if}
      <Rematch {room} />
    {/snippet}
  </Page>
{/if}

<style>
  ol {
    position: absolute;
    top: calc(112 * var(--u));
    right: calc(56 * var(--u));
    bottom: calc(220 * var(--u));
    left: calc(520 * var(--u));
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  ol:not(.long) {
    align-items: flex-end;
  }

  .beside {
    right: calc(430 * var(--u));
  }

  .who {
    display: flex;
    width: 100%;
  }

  .stand {
    flex: 1;
    max-width: calc(220 * var(--u));
    min-width: 0;
  }

  .stand .who {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .stand .figure {
    display: flex;
    align-items: flex-end;
  }

  button.who {
    border-radius: calc(20 * var(--u));
    transition: translate 0.4s var(--settle);
  }

  @media (hover: hover) {
    button.who:hover {
      translate: 0 calc(-4 * var(--u));
    }
  }

  b,
  .value,
  small {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  b {
    font-size: max(16px, calc(25 * var(--u)));
    font-weight: 600;
    line-height: 1.25;
  }

  .stand b {
    margin-top: calc(18 * var(--u));
  }

  .value,
  small {
    color: var(--soft);
    font-size: max(13px, calc(18 * var(--u)));
    font-variant-numeric: tabular-nums;
    line-height: 1.4;
  }

  small {
    min-height: 1.4em;
  }

  .asking {
    color: var(--streak);
  }

  .beside small {
    min-height: 2.6em;
    line-height: 1.3;
    text-wrap: balance;
    white-space: normal;
  }

  .long {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr)) calc(330 * var(--u));
    grid-template-rows: repeat(
      var(--rest),
      calc(max(350 / var(--rest), min(58, 568 / var(--rest))) * var(--u))
    );
    align-content: center;
    column-gap: calc(12 * var(--u));
  }

  .long .stand {
    grid-row: 1 / -1;
    align-self: end;
  }

  .long .row {
    grid-column: 4;
    align-self: stretch;
  }

  .long.beside .row {
    display: none;
  }

  .long.beside {
    display: flex;
  }

  .row .who {
    align-items: center;
    gap: calc(16 * var(--u));
    height: 100%;
  }

  .row .figure {
    display: flex;
    flex: none;
    justify-content: center;
    width: calc(44 * var(--u));
  }

  .row b {
    font-size: max(15px, calc(21 * var(--u)));
    font-weight: 500;
  }

  .row .value {
    order: 1;
    margin-left: auto;
  }

  .row small {
    min-height: 0;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    ol,
    ol:not(.long),
    .long {
      position: static;
      display: flex;
      flex: 1;
      flex-wrap: wrap;
      gap: 0;
      align-content: safe center;
      align-items: flex-end;
      justify-content: space-around;
      min-height: 0;
      overflow: hidden auto;
      scrollbar-width: none;
    }

    .stand {
      flex: 0 0 calc(99.8% / var(--standing));
      max-width: none;
    }

    .stand b {
      margin-top: calc(10 * var(--u));
      font-size: max(15px, calc(17 * var(--u)));
    }

    .value,
    small {
      font-size: max(13px, calc(14 * var(--u)));
    }

    .long .row {
      flex: 0 0 100%;
      height: max(48px, calc(56 * var(--u)));
      border-top: 1px solid var(--rule);
    }

    .row:nth-child(4) {
      margin-top: calc(22 * var(--u));
    }

    .row b {
      font-size: max(16px, calc(18 * var(--u)));
    }

    .row .value {
      font-size: max(14px, calc(16 * var(--u)));
    }
  }

  :global([data-layout~='turned']) {
    ol,
    ol:not(.long) {
      position: static;
      flex: 1;
      align-items: flex-end;
      min-height: 0;
    }

    .stand b {
      margin-top: calc(6 * var(--u));
      font-size: max(14px, calc(16 * var(--u)));
    }

    .value,
    small {
      font-size: max(12px, calc(13 * var(--u)));
      line-height: 1.3;
    }

    .long {
      grid-template-columns: repeat(3, minmax(0, 1fr)) repeat(2, calc(190 * var(--u)));
      grid-template-rows: repeat(var(--tiers), max(40px, calc(40 * var(--u))));
      align-content: safe center;
      overflow: hidden auto;
      scrollbar-width: none;
    }

    .long .stand {
      position: sticky;
      bottom: 0;
    }

    .long .row {
      grid-column: auto;
    }

    .row .who {
      gap: calc(6 * var(--u));
    }

    .row .figure {
      width: calc(28 * var(--u));
    }

    .row b {
      font-size: max(12.5px, calc(14 * var(--u)));
    }
  }
</style>
