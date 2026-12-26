<script lang="ts">
  import type { Race } from '@sudoku/model';

  import { fetchRecorded } from '../../challenge/api';
  import { raceAgainst } from '../../challenge/recorded';
  import Frame from '../../components/Frame.svelte';
  import Pill from '../../components/Pill.svelte';
  import Title from '../../components/Title.svelte';
  import { router } from '../../navigation/router.svelte';
  import type { Room } from '../../room/room.svelte';
  import Pair from '../../ropes/Pair.svelte';
  import { LEVELS, MODES, challengeText, list, text } from '../../text';

  const TICK = 200;
  const LONG_WAIT = 20_000;
  const MOST_NAMED = 2;

  let { room, onleave }: { room: Room; onleave: () => void } = $props();

  const openedAt = Date.now();

  let waited = $state(0);
  let now = $state(0);
  let recorded = $state.raw<Race | null>(null);

  const others = $derived(room.players.filter((player) => player !== room.me));
  const untilStart = $derived(room.departsAt === null ? null : Math.max(0, room.departsAt - now));
  const isLong = $derived(waited > LONG_WAIT);
  const isAlone = $derived(untilStart === null);
  const title = $derived.by(() => {
    if (others.length === 0) return text.searching;
    if (others.length <= MOST_NAMED) return list(others.map(({ name }) => name));
    return text.playersIn(room.players.length);
  });
  const status = $derived.by(() => {
    if (untilStart !== null) return text.startsSoon(Math.ceil(untilStart / 1000));
    if (recorded) return challengeText.recordingOffer;
    return isLong ? text.nobodyYet : text.lookingFor;
  });

  $effect(() => {
    const tick = () => {
      waited = Date.now() - openedAt;
      now = room.now();
    };
    tick();
    const timer = setInterval(tick, TICK);
    return () => clearInterval(timer);
  });

  $effect(() => {
    if (!isLong) return;
    fetchRecorded(room.settings.level).then(
      (race) => (recorded = race),
      () => undefined,
    );
  });

  function playRecorded() {
    raceAgainst(recorded!);
    room.leave();
    router.go({ screen: 'recorded' });
  }
</script>

<Frame exit={{ label: text.stopSearching, act: onleave }} grounded>
  {#snippet picture()}<Pair hold={isAlone ? 'near' : 'tied'} />{/snippet}

  <div class="search">
    <Title {title} detail={status} />
    <p>{MODES[room.settings.mode]}, {LEVELS[room.settings.level].toLowerCase()}</p>
  </div>

  {#snippet actions()}
    {#if recorded && isAlone}
      <Pill main onclick={playRecorded}>{challengeText.playRecording}</Pill>
    {/if}
    <Pill onclick={onleave}>{text.cancel}</Pill>
  {/snippet}
</Frame>

<style>
  .search {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: calc(40 * var(--u));
  }

  p {
    flex: none;
    margin: 0;
    font-size: max(15px, calc(25 * var(--u)));
    line-height: 1.35;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .search {
    flex-direction: column;
    align-items: flex-start;
    gap: calc(14 * var(--u));

    & p {
      font-size: max(14px, calc(18 * var(--u)));
    }
  }

  :global([data-layout~='turned']) p {
    font-size: max(14px, calc(17 * var(--u)));
  }
</style>
