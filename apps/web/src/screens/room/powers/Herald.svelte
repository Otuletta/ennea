<script lang="ts">
  import PowerImage from '../../../components/PowerImage.svelte';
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
      <div class="news" data-news in:land out:dissolve {@attach expire(arsenal.news)}>
        <PowerImage name={arsenal.news.power} />
        <p>
          <strong>{arsenal.news.title}</strong>
          {#if arsenal.news.by}<span class="by">{arsenal.news.by}</span>{/if}
          <span>{arsenal.news.detail}</span>
        </p>
      </div>
    {/key}
  {/if}
</div>

<style>
  .herald {
    display: grid;
    justify-items: start;
  }

  .by {
    display: none;
  }

  .news {
    --power: calc(80 * var(--u));

    grid-area: 1 / 1;
    display: flex;
    align-items: center;
    gap: calc(16 * var(--u));
  }

  .news > :global(img) {
    flex: none;
    margin: 0 calc(-6 * var(--u));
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
    font-weight: 600;
    line-height: 1.2;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .herald {
    justify-items: center;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .by {
    display: inline;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .news {
    --power: calc(58 * var(--u));

    gap: calc(12 * var(--u));
    padding: 0 calc(8 * var(--u));

    & p {
      font-size: max(13px, calc(16 * var(--u)));
      line-height: 1.25;
    }

    & strong {
      font-size: max(15px, calc(20 * var(--u)));
    }
  }

  :global([data-layout~='turned']) .news {
    --power: calc(54 * var(--u));

    display: block;

    & p {
      font-size: max(13px, calc(15 * var(--u)));
    }

    & strong {
      font-size: max(15px, calc(19 * var(--u)));
    }
  }
</style>
