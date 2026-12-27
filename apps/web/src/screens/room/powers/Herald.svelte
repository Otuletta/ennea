<script lang="ts">
  import Icon from '../../../components/Icon.svelte';
  import { dissolve, land } from '../../../components/transitions';
  import type { Arsenal, News } from '../../../room/arsenal.svelte';

  const LIFETIME = 2_600;

  let { arsenal }: { arsenal: Arsenal } = $props();

  function expire({ id }: News) {
    return () => {
      const timer = setTimeout(() => arsenal.endNews(id), LIFETIME);
      return () => clearTimeout(timer);
    };
  }
</script>

<div class="herald" role="status">
  {#if arsenal.news}
    {#key arsenal.news.id}
      <div
        class={['news', arsenal.news.tone]}
        data-news
        in:land
        out:dissolve
        {@attach expire(arsenal.news)}
      >
        <i><Icon name={arsenal.news.icon} size={30} /></i>
        <p><strong>{arsenal.news.title}</strong> <span>{arsenal.news.detail}</span></p>
      </div>
    {/key}
  {/if}
</div>

<style>
  .herald {
    display: grid;
    justify-items: center;
  }

  .news {
    grid-area: 1 / 1;
    display: flex;
    align-items: center;
    gap: calc(16 * var(--u));
  }

  i {
    display: grid;
    flex: none;
    place-items: center;
    width: max(40px, calc(56 * var(--u)));
    height: max(40px, calc(56 * var(--u)));
    border-radius: 50%;
    background: var(--fill);
    color: var(--on);
  }

  .harm i {
    background: var(--accent);
    color: var(--ground);
  }

  .gold i {
    background: var(--sand);
    color: #1b354b;
  }

  p {
    margin: 0;
    font-size: max(13px, calc(19 * var(--u)));
    line-height: 1.3;
    text-wrap: pretty;
  }

  strong {
    display: block;
    font-size: max(15px, calc(25 * var(--u)));
    font-weight: inherit;
    line-height: 1.2;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .news {
    gap: calc(12 * var(--u));
    padding: 0 calc(8 * var(--u));
  }

  :global([data-layout~='turned']) {
    .news {
      display: block;
    }

    i {
      width: calc(36 * var(--u));
      height: calc(36 * var(--u));
      margin-bottom: calc(6 * var(--u));
    }
  }
</style>
