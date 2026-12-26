<script lang="ts">
  import { router } from '../navigation/router.svelte';
  import LevelKnot from '../ropes/LevelKnot.svelte';
  import { text } from '../text';
  import Frame from './Frame.svelte';
  import Pill from './Pill.svelte';
  import Title from './Title.svelte';
  import { rise } from './transitions';

  const PATIENCE = 500;

  interface Props {
    title?: string;
    body: string;
    retry?: { label: string; act: () => void };
  }

  let { title, body, retry }: Props = $props();
</script>

<Frame>
  {#snippet picture()}<LevelKnot level="beginner" alone />{/snippet}

  <div role="status" in:rise|global={{ delay: title ? 0 : PATIENCE }}>
    <Title title={title ?? body} detail={title ? body : undefined} small />
  </div>

  {#snippet actions()}
    {#if title}
      {#if retry}<Pill main onclick={retry.act}>{retry.label}</Pill>{/if}
      <Pill main={!retry} onclick={() => router.go({ screen: 'home' })}>{text.home}</Pill>
    {/if}
  {/snippet}
</Frame>
