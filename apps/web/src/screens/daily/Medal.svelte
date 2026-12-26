<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import { daysOf } from '../../daily/calendar';
  import { dailyRecord } from '../../daily/record.svelte';
  import { dailyText } from '../../text/daily';

  let { month }: { month: number } = $props();

  const days = $derived(daysOf(month).length);
  const solved = $derived(dailyRecord.solvedIn(month));
</script>

<section>
  <span class={['disc', { won: solved === days }]} style:--done={solved / days}>
    <Icon name="medal" size={34} />
  </span>
  <div>
    <h2>{dailyText.medal(month)}</h2>
    <p>{dailyText.medalProgress(solved, days)}</p>
  </div>
</section>

<style>
  section {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: calc(18 * var(--u));
    text-align: right;
  }

  .disc {
    position: relative;
    display: grid;
    flex: none;
    place-items: center;
    width: calc(88 * var(--u));
    height: calc(88 * var(--u));
    border-radius: 50%;
    background: var(--chip);
    color: var(--soft);
    transition:
      background 0.4s ease,
      color 0.4s ease;
  }

  .disc::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: conic-gradient(var(--amber) calc(var(--done) * 1turn), var(--rule) 0);
    mask: radial-gradient(closest-side, transparent calc(100% - 3.5px), #000 calc(100% - 3px));
  }

  .won {
    background: var(--amber);
    color: var(--amber-ink);
  }

  h2 {
    margin: 0;
    font-size: max(15px, calc(22 * var(--u)));
    font-weight: 500;
    line-height: 1.3;
  }

  p {
    margin: 0;
    font-size: max(13px, calc(18 * var(--u)));
    line-height: 1.4;
    color: var(--soft);
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) section {
    flex-direction: row;
    align-items: center;
    width: 100%;
    text-align: left;
  }

  :global([data-layout~='phone']) .disc {
    width: calc(72 * var(--u));
    height: calc(72 * var(--u));
  }

  :global([data-layout~='upright']) section {
    margin-top: calc(16 * var(--u));
    padding: 0 calc(15 * var(--u));
  }

  :global([data-layout~='turned']) section {
    gap: calc(12 * var(--u));
  }
</style>
