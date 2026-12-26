<script lang="ts">
  import type { Race } from '@sudoku/model';

  import { fetchRecorded } from '../../challenge/api';
  import { raceAgainst } from '../../challenge/recorded';
  import Actions from '../../components/Actions.svelte';
  import Panel from '../../components/Panel.svelte';
  import Pill from '../../components/Pill.svelte';
  import Scene from '../../components/Scene.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { router } from '../../navigation/router.svelte';
  import type { Room } from '../../room/room.svelte';
  import { challengeText } from '../../text/challenge';
  import { LEVELS, MODES, clock, text } from '../../text/es';
  import Seats from './Seats.svelte';

  const TICK = 200;
  const LONG_WAIT = 20_000;

  let { room, onleave }: { room: Room; onleave: () => void } = $props();

  const openedAt = Date.now();
  let waited = $state(0);
  let now = $state(0);
  let recorded = $state.raw<Race | null>(null);

  const untilStart = $derived(room.departsAt === null ? null : Math.max(0, room.departsAt - now));
  const isLong = $derived(waited > LONG_WAIT);
  const isAlone = $derived(untilStart === null);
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

<Scene>
  {#snippet panel()}
    <Panel hero={clock(Math.floor(waited / 1000))} heroRole="timer">
      {#snippet label()}
        {MODES[room.settings.mode]}, {LEVELS[room.settings.level].toLowerCase()}
      {/snippet}
      <div>{status}</div>
    </Panel>
  {/snippet}

  {#snippet slab()}<Seats {room} />{/snippet}

  {#snippet deck()}
    <Actions>
      <Pill large onclick={onleave}>{text.stopSearching}</Pill>
      {#if recorded && isAlone}
        <Pill large main onclick={playRecorded}>{challengeText.playRecording}</Pill>
      {/if}
    </Actions>
  {/snippet}

  {#snippet corner()}<ThemeButton />{/snippet}
</Scene>
