<script lang="ts">
  import Gathered from '../../components/Gathered.svelte';
  import Layer from '../../components/Layer.svelte';
  import Page from '../../components/Page.svelte';
  import Pill from '../../components/Pill.svelte';
  import type { Match } from '../../room/match.svelte';
  import { tintOf } from '../../room/colors';
  import type { Room } from '../../room/room.svelte';
  import { MODES, numeral, text } from '../../text';

  interface Props {
    room: Room;
    match: Match;
    onleave: () => void;
    onclose: () => void;
  }

  let { room, match, onleave, onclose }: Props = $props();

  const people = $derived(
    room.present.map((player) => {
      const isYou = player === room.me;
      return {
        id: player.id,
        glyph: String(room.players.indexOf(player) + 1),
        color: tintOf(room.colorOf(player)),
        lies: isYou ? (1 as const) : undefined,
        name: isYou ? text.you : player.name,
        detail: numeral(match.pointsOf(player)),
      };
    }),
  );
</script>

<Layer label={text.askLeave} {onclose}>
  <Page
    kicker={MODES[room.mode]}
    title={text.askLeave}
    detail={text.leavingIsFinal}
    exit={{ icon: 'close', label: text.close, act: onclose }}
  >
    <Gathered {people} label={text.players} />

    {#snippet actions()}
      <span class="lead"></span>
      <Pill icon="leave" onclick={onleave}>{text.leave}</Pill>
      <Pill main icon="playing" onclick={onclose}>{text.stay}</Pill>
    {/snippet}
  </Page>
</Layer>

<style>
  :global(:is([data-layout='tall'], [data-layout~='upright'])) .lead {
    display: none;
  }
</style>
