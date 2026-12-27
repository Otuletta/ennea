<script lang="ts">
  import type { Snippet } from 'svelte';

  import type { Recap, Settings } from '@sudoku/model';

  import Frame from '../../components/Frame.svelte';
  import PersonRow from '../../components/PersonRow.svelte';
  import Pill from '../../components/Pill.svelte';
  import Side from '../../components/Side.svelte';
  import { hasSystemKey } from '../../play/keyboard';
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

  const MOST_DETAILED = 6;

  interface Row {
    id: number;
    name: string;
    color: number;
    note?: string;
    detail: string;
    share: number;
    isMine: boolean;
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

  let isReviewing = $state(false);

  const { mode, settings, teams } = $derived(room);
  const { isDecidedByPoints } = $derived(TRAITS[mode]);
  const standings = $derived(match.standings ?? []);
  const outcome = $derived(describeOutcome(room, match, standings));
  const longestWord = $derived(Math.max(...outcome.split(' ').map(({ length }) => length)));
  const total = $derived(match.board.filter(({ kind }) => kind !== 'given').length);
  const best = $derived(Math.max(1, ...standings.map(({ points }) => points)));
  const time = $derived(
    clock(
      Math.floor(
        Math.max(0, ...recap.teams.flatMap(({ solves }) => solves.map(({ at }) => at))) / 1000,
      ),
    ),
  );
  const rows = $derived(mode === 'coop' ? describeMates() : describeSides());

  function describeSides(): Row[] {
    return standings.map(({ team, points, forfeited, eliminated }) => {
      const { name = '', color = OWN_COLOR, players = [], isMine = false } = teams.of(team) ?? {};
      const solved = match.ranking.find((side) => side.team === team)?.solved.length ?? 0;
      return {
        id: team,
        name: isMine && players.length === 1 ? text.you : name,
        color,
        note: forfeited ? text.gaveUp : eliminated ? text.eliminated : undefined,
        detail: detailOf(team, solved, points),
        share: isDecidedByPoints ? points / best : solved / total,
        isMine,
        look: isMine ? undefined : () => look(players.map(({ id }) => id)),
      };
    });
  }

  function describeMates(): Row[] {
    const most = Math.max(1, ...match.members.map(({ points }) => points));
    return match.members.map(({ player, points }) => ({
      id: player,
      name: player === room.you ? text.you : teams.nameOf(player),
      color: teams.colorOfPlayer(player),
      detail: numeral(points),
      share: points / most,
      isMine: player === room.you,
      look: player === room.you ? undefined : () => look([player]),
    }));
  }

  function detailOf(team: number, solved: number, points: number): string {
    if (isDecidedByPoints) return numeral(points);
    if (mode === 'lines') {
      const blocks = match.blockCounts.get(team) ?? 0;
      return standings.length > MOST_DETAILED ? numeral(blocks) : text.blocks(blocks);
    }
    return text.progress(solved, total);
  }

  function look(players: number[]) {
    if (players.length === 1) room.openPerson(players[0]!);
    else room.togglePeople();
  }

  function review(isOpen: boolean) {
    transition('screen', () => (isReviewing = isOpen));
  }

  function closeReview(event: KeyboardEvent) {
    if (event.key === 'Escape' && !hasSystemKey(event) && isReviewing && !panel) review(false);
  }
</script>

<svelte:window onkeydown={closeReview} />

{#if isReviewing}
  <MatchReview {room} {match} {recap} {panel} onclose={() => review(false)} />
{:else}
  <Frame exit={{ label: text.leaveRoom, act: onleave }} tall={panel !== undefined}>
    {#snippet corner()}<ChatButton {room} />{/snippet}

    {#if panel}
      <div class="panel">{@render panel()}</div>
    {:else}
      <div class="outcome" style:--longest={longestWord} style:--length={outcome.length}>
        <h1>{outcome}</h1>
        <p>{text.total(match.score)}</p>
        <p>{MODES[mode]}, {LEVELS[settings.level].toLowerCase()}, {time}</p>
        {#if room.host && !room.isHost && room.access !== 'world'}
          <p class="wait">{text.hostDecides(room.host.name)}</p>
        {/if}
      </div>
    {/if}

    <Side>
      <ol aria-label={text.standings}>
        {#each rows as { id, name, color, note, detail, share, isMine, look } (id)}
          <li>
            <svelte:element
              this={look ? 'button' : 'div'}
              class="row"
              role={look ? undefined : 'presentation'}
              onclick={look}
            >
              <PersonRow {color} {name} detail={note} {share} strong={isMine}>{detail}</PersonRow>
            </svelte:element>
          </li>
        {/each}
      </ol>
    </Side>

    {#snippet actions()}
      {#if !panel}
        <Rematch {room} />
        <Pill onclick={() => review(true)}>{text.review}</Pill>
        {#if room.access === 'world'}
          <Pill onclick={() => onsearch(settings)}>{text.searchAnother}</Pill>
        {:else if room.isHost}
          <Pill aria-label={text.backToRoom} onclick={() => room.send({ type: 'backToLobby' })}>
            {text.room}
          </Pill>
        {/if}
      {/if}
    {/snippet}
  </Frame>
{/if}

<style>
  ol {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .row {
    display: block;
    width: 100%;
    text-align: left;
  }

  .outcome {
    width: calc(440 * var(--u));
  }

  .panel {
    width: calc(430 * var(--u));
    height: 100%;
    padding-top: calc(40 * var(--u));
  }

  h1 {
    margin: 0 0 calc(18 * var(--u));
    font-size: min(calc(100 * var(--u)), calc(760 / var(--longest) * var(--u)));
    line-height: 1.02;
    letter-spacing: -0.028em;
    overflow-wrap: anywhere;
  }

  p {
    margin: 0;
    font-size: max(14px, calc(23 * var(--u)));
    line-height: 1.4;
  }

  .wait {
    color: var(--soft);
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .outcome {
      width: auto;
    }

    h1 {
      margin-bottom: calc(6 * var(--u));
      font-size: min(calc(46 * var(--u)), calc(660 / var(--length) * var(--u)));
      white-space: nowrap;
    }

    p {
      font-size: max(14px, calc(17 * var(--u)));
    }
  }

  :global([data-layout~='turned']) {
    .outcome {
      width: calc(300 * var(--u));
    }

    h1 {
      margin-bottom: calc(6 * var(--u));
      font-size: min(calc(46 * var(--u)), calc(420 / var(--longest) * var(--u)));
    }

    p {
      font-size: max(13px, calc(15.5 * var(--u)));
    }
  }
</style>
