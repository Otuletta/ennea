<script lang="ts">
  import Pill from '../../components/Pill.svelte';
  import Scene from '../../components/Scene.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { land, rise } from '../../components/transitions';
  import { router } from '../../navigation/router.svelte';
  import type { RoomEnd } from '../../room/room.svelte';
  import { text } from '../../text/es';

  let { end, onretry }: { end: RoomEnd | null; onretry: () => void } = $props();

  const notice = $derived(end ? text.ends[end] : null);
  const canRetry = $derived(end !== null && end !== 'missing');
</script>

<Scene>
  {#snippet panel()}{/snippet}

  {#snippet slab()}
    <div class="notice" role="status">
      {#if notice}
        <h1 in:rise|global={{ delay: 120 }}>{notice.title}</h1>
        <p in:rise|global={{ delay: 180 }}>{notice.body}</p>
      {:else}
        <p in:rise|global={{ delay: 500 }}>{text.connecting}</p>
      {/if}
    </div>
  {/snippet}

  {#snippet deck()}
    {#if notice}
      <div class="actions" in:land>
        <Pill large main={!canRetry} onclick={() => router.go({ screen: 'home' })}>
          {text.home}
        </Pill>
        {#if canRetry}<Pill large main onclick={onretry}>{text.enter}</Pill>{/if}
      </div>
    {/if}
  {/snippet}

  {#snippet corner()}<ThemeButton />{/snippet}
</Scene>

<style>
  .notice {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 0 calc(80 * var(--u));
    text-align: center;
  }

  h1 {
    margin: 0;
    font-size: calc(52 * var(--u));
    font-weight: 300;
    line-height: 1.12;
    letter-spacing: -0.02em;
    text-wrap: balance;
  }

  p {
    margin: calc(18 * var(--u)) 0 0;
    font-size: max(15px, calc(22 * var(--u)));
    color: var(--soft);
    text-wrap: balance;
  }

  .actions {
    display: flex;
    gap: calc(12 * var(--u));
  }
</style>
