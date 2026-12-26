<script lang="ts">
  import Icon from '../../../components/Icon.svelte';
  import { dissolve, land } from '../../../components/transitions';
  import { rowOf } from '../../../play/cells';
  import type { Arsenal, News } from '../../../room/arsenal.svelte';
  import type { Match } from '../../../room/match.svelte';

  const LIFETIME = 2_600;

  let { match, arsenal }: { match: Match; arsenal: Arsenal } = $props();

  const highest = $derived(arsenal.trouble?.type === 'burn' ? 2 : 5);
  const isBelow = $derived(rowOf(match.selected) < highest);

  function expire({ id }: News) {
    return () => {
      const timer = setTimeout(() => arsenal.endNews(id), LIFETIME);
      return () => clearTimeout(timer);
    };
  }
</script>

<div class={['herald', { below: isBelow }]} role="status">
  {#if arsenal.news}
    {#key arsenal.news.id}
      <div class={['news', arsenal.news.tone]} in:land out:dissolve {@attach expire(arsenal.news)}>
        <i><Icon name={arsenal.news.icon} size={34} /></i>
        <p><strong>{arsenal.news.title}</strong> <span>{arsenal.news.detail}</span></p>
      </div>
    {/key}
  {/if}
</div>

<style>
  .herald {
    position: absolute;
    top: calc(34 * var(--u));
    left: 0;
    right: 0;
    display: grid;
    justify-items: center;
    pointer-events: none;
  }

  .below {
    top: auto;
    bottom: calc(34 * var(--u));
  }

  .news {
    --tone: var(--mine);

    grid-area: 1 / 1;
    display: flex;
    align-items: center;
    gap: calc(16 * var(--u));
    max-width: calc(560 * var(--u));
    padding: calc(12 * var(--u)) calc(28 * var(--u)) calc(12 * var(--u)) calc(12 * var(--u));
    border-radius: calc(48 * var(--u));
    background: var(--sheet);
    box-shadow:
      inset 0 0 0 calc(2 * var(--u)) color-mix(in srgb, var(--tone) 55%, transparent),
      0 calc(14 * var(--u)) calc(44 * var(--u)) var(--shade);
  }

  .harm {
    --tone: var(--wrong);
  }

  .gold {
    --tone: var(--gold);
  }

  i {
    display: grid;
    flex: none;
    place-items: center;
    width: calc(62 * var(--u));
    height: calc(62 * var(--u));
    border-radius: 50%;
    background: var(--tone);
    color: var(--sheet-solid);
  }

  p {
    margin: 0;
    font-size: max(13px, calc(19 * var(--u)));
    line-height: 1.3;
    color: var(--soft);
    text-wrap: pretty;
  }

  strong {
    display: block;
    font-size: max(15px, calc(25 * var(--u)));
    font-weight: 600;
    line-height: 1.2;
    color: var(--ink);
  }
</style>
