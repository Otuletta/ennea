<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import Pill from '../../components/Pill.svelte';
  import { Sharing } from '../../components/sharing.svelte';
  import type { DailyGame } from '../../daily/daily-game.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { pathOf } from '../../navigation/router.svelte';
  import { dailyResult } from '../../text/daily';
  import { COPY_LABELS, text } from '../../text/es';

  let { game }: { game: DailyGame } = $props();

  const sharing = new Sharing();

  const idle = $derived(layout.isPhone ? text.shareResult : text.copyResult);
  const icon = $derived(layout.isPhone ? 'share' : 'copy');

  function share() {
    const url = new URL(pathOf({ screen: 'daily' }), location.href).href;
    const result = `${dailyResult(game)}\n${url}`;
    if (layout.isPhone) sharing.share({ text: result });
    else sharing.copy(result);
  }
</script>

<Pill large main onclick={share}>
  <Icon name={sharing.state === 'done' ? 'check' : icon} size={24} />
  <span aria-live="polite">{sharing.state === 'idle' ? idle : COPY_LABELS[sharing.state]}</span>
</Pill>
