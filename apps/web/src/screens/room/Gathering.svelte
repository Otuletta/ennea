<script lang="ts">
  import Panel from '../../components/Panel.svelte';
  import Pill from '../../components/Pill.svelte';
  import Scene from '../../components/Scene.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { land } from '../../components/transitions';
  import type { Room } from '../../room/room.svelte';
  import { LEVELS, MODES, clock, text } from '../../text/es';
  import Seats from './Seats.svelte';

  const TICK = 200;
  const LONG_WAIT = 20_000;

  let { room, onleave }: { room: Room; onleave: () => void } = $props();

  const openedAt = Date.now();
  let waited = $state(0);
  let now = $state(0);

  const untilStart = $derived(room.departsAt === null ? null : Math.max(0, room.departsAt - now));
  const status = $derived.by(() => {
    if (untilStart !== null) return text.startsSoon(Math.ceil(untilStart / 1000));
    return waited > LONG_WAIT ? text.nobodyYet : text.lookingFor;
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
    <div in:land|global><Pill large onclick={onleave}>{text.stopSearching}</Pill></div>
  {/snippet}

  {#snippet corner()}<ThemeButton />{/snippet}
</Scene>
