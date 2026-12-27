<script lang="ts">
  import { layout } from '../layout/layout.svelte';
  import { COPY_LABELS } from '../text';
  import Pill from './Pill.svelte';
  import type { IconName } from './icons';
  import { Sharing } from './sharing.svelte';

  interface Props {
    copyLabel: string;
    copied: () => string;
    shareLabel?: string;
    shared?: () => ShareData;
    main?: boolean;
    icon?: IconName;
  }

  let { copyLabel, copied, shareLabel, shared, main = true, icon }: Props = $props();

  const sharing = new Sharing();

  const isShared = $derived(layout.isPhone && shared !== undefined);
  const idle = $derived(isShared ? shareLabel : copyLabel);
  const sign = $derived(icon ?? (isShared ? 'share' : 'link'));

  function share() {
    if (isShared) sharing.share(shared!());
    else sharing.copy(copied());
  }
</script>

<Pill {main} icon={sharing.state === 'done' ? 'check' : sign} onclick={share}>
  <span aria-live="polite">{sharing.state === 'idle' ? idle : COPY_LABELS[sharing.state]}</span>
</Pill>
