<script lang="ts">
  import { layout } from '../layout/layout.svelte';
  import { COPY_LABELS } from '../text';
  import Icon from './Icon.svelte';
  import Pill from './Pill.svelte';
  import { Sharing } from './sharing.svelte';

  interface Props {
    shareLabel: string;
    copyLabel: string;
    shared: () => ShareData;
    copied: () => string;
    main?: boolean;
  }

  let { shareLabel, copyLabel, shared, copied, main = true }: Props = $props();

  const sharing = new Sharing();

  const idle = $derived(layout.isPhone ? shareLabel : copyLabel);
  const icon = $derived(layout.isPhone ? 'share' : 'copy');

  function share() {
    if (layout.isPhone) sharing.share(shared());
    else sharing.copy(copied());
  }
</script>

<Pill {main} onclick={share}>
  <Icon name={sharing.state === 'done' ? 'check' : icon} size={26} />
  <span aria-live="polite">{sharing.state === 'idle' ? idle : COPY_LABELS[sharing.state]}</span>
</Pill>
