<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    label?: Snippet;
    hero: string;
    heroRole?: 'timer';
    children: Snippet;
  }

  let { label, hero, heroRole, children }: Props = $props();

  const isNumeric = $derived(/^[\d:]+$/.test(hero));
</script>

<header>
  <div class="heading">
    <div class="label">{@render label?.()}</div>
    <div class={['hero', { long: hero.length > 5 }]} role={heroRole ?? 'img'} aria-label={hero}>
      {#if isNumeric}
        {#each hero as glyph, index (hero.length - index)}
          <span class={['slot', { colon: glyph === ':' }]} aria-hidden="true">{glyph}</span>
        {/each}
      {:else}
        <span aria-hidden="true">{hero}</span>
      {/if}
    </div>
  </div>
  <div class="status" aria-live="polite">{@render children()}</div>
</header>

<style>
  header {
    position: relative;
    margin-top: calc(-40 * var(--u));
  }

  .label {
    display: flex;
    font-size: max(15px, calc(22 * var(--u)));
    font-weight: 500;
    line-height: 1.3;
    color: var(--soft);
  }

  .hero {
    display: flex;
    margin-left: -0.05em;
    font-size: calc(104 * var(--u));
    font-weight: 200;
    line-height: 1;
    white-space: nowrap;
  }

  .long {
    font-size: calc(84 * var(--u));
  }

  .slot {
    width: 0.58em;
    text-align: center;
  }

  .colon {
    width: 0.24em;
  }

  .status {
    position: absolute;
    top: 100%;
    left: 0;
    width: 100%;
    margin-top: calc(18 * var(--u));
    font-size: max(14px, calc(19 * var(--u)));
    line-height: 1.4;
    text-wrap: balance;
    color: var(--soft);
  }

  @media (max-aspect-ratio: 11/10) {
    header {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      align-items: end;
      column-gap: calc(40 * var(--u));
      width: calc(684 * var(--u));
      min-height: calc(270 * var(--u));
      padding-top: calc(60 * var(--u));
      margin: 0;
    }

    .status {
      position: static;
      padding-bottom: calc(14 * var(--u));
    }
  }
</style>
