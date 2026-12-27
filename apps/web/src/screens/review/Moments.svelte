<script lang="ts">
  import Pill from '../../components/Pill.svelte';
  import Message from '../../components/Message.svelte';
  import { layout } from '../../layout/layout.svelte';
  import type { Replay } from '../../replay/replay.svelte';
  import { explain, text } from '../../text';
  import { describeMoment } from './describe';

  const FEW = 3;

  let { replay }: { replay: Replay } = $props();

  const lesson = $derived(replay.hint ? explain(replay.hint) : null);
  const near = $derived.by(() => {
    const last = replay.moments.findLastIndex(({ at }) => at <= replay.at);
    return Math.max(0, Math.min(last - 1, replay.moments.length - FEW));
  });
  const shown = $derived(
    layout.isStacked ? replay.moments.slice(near, near + FEW) : replay.moments,
  );
</script>

{#if lesson}
  <Message title={lesson.title} body={lesson.body}>
    <Pill onclick={() => replay.close()}>{text.close}</Pill>
  </Message>
{:else}
  <section>
    <h2>{text.moments}</h2>
    {#if shown.length === 0}
      <p>{text.noMoments}</p>
    {:else}
      <ul aria-label={text.moments}>
        {#each shown as moment (moment)}
          {const { title, detail, time } = $derived(describeMoment(moment))}
          {const isCurrent = $derived(moment === replay.moment)}
          <li>
            <button
              class={{ current: isCurrent }}
              aria-current={isCurrent ? 'step' : undefined}
              aria-label="{title}, {detail}, {time}"
              onclick={() => replay.visit(moment)}
            >
              <b>{time}</b>
              <span>{title}</span>
            </button>
          </li>
        {/each}
      </ul>
    {/if}
  </section>
{/if}

<style>
  h2 {
    margin: 0 0 calc(14 * var(--u));
    padding-top: calc(4 * var(--u));
    color: var(--soft);
    font-size: max(16px, calc(28 * var(--u)));
    font-weight: 400;
    line-height: 1.2;
  }

  p {
    margin: 0;
    font-size: max(15px, calc(22 * var(--u)));
    line-height: 1.4;
  }

  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li:not(:last-child) {
    border-bottom: 1px solid var(--rule);
  }

  button {
    display: flex;
    align-items: center;
    width: 100%;
    height: calc(84 * var(--u));
    font-size: max(15px, calc(22 * var(--u)));
    line-height: 1.2;
    text-align: left;
  }

  button::after {
    content: '';
    flex: none;
    width: calc(10 * var(--u));
    height: calc(10 * var(--u));
    margin-left: auto;
    border-radius: 50%;
    background: var(--accent);
    opacity: 0;
    scale: 0;
    transition:
      opacity 0.2s ease,
      scale 0.35s var(--bounce);
  }

  b {
    flex: none;
    width: calc(88 * var(--u));
    color: var(--figure);
    font-family: var(--figures);
    font-size: calc(32 * var(--u));
    font-weight: 400;
  }

  span {
    min-width: 0;
    transition: translate 0.3s var(--glide);
  }

  .current {
    font-weight: 700;
  }

  .current::after {
    opacity: 1;
    scale: 1;
  }

  @media (hover: hover) {
    button:hover span {
      translate: calc(5 * var(--u));
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    h2 {
      display: none;
    }

    button {
      height: max(40px, calc(44 * var(--u)));
      font-size: max(14px, calc(17 * var(--u)));
    }

    b {
      width: calc(62 * var(--u));
      font-size: calc(22 * var(--u));
    }

    span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  :global([data-layout='tall']) button {
    height: calc(52 * var(--u));
    font-size: calc(20 * var(--u));
  }

  :global([data-layout='tall']) b {
    width: calc(76 * var(--u));
    font-size: calc(26 * var(--u));
  }

  :global([data-layout~='turned']) {
    button {
      font-size: max(12.5px, calc(14.5 * var(--u)));
    }

    span {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      line-clamp: 2;
      white-space: normal;
    }

    b {
      width: calc(46 * var(--u));
      font-size: calc(18 * var(--u));
    }
  }
</style>
