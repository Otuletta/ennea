<script lang="ts">
  let { time, urgent = false }: { time: string; urgent?: boolean } = $props();
</script>

<div class={['time', { urgent }]} role="timer" aria-label={time}>{time}</div>

<style>
  .time {
    margin-left: -0.04em;
    font-size: calc(84 * var(--u));
    font-weight: 300;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    letter-spacing: -0.045em;
    white-space: nowrap;
    transition: color 0.4s ease;
  }

  .urgent {
    color: var(--wrong);
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .time {
    margin: 0;
    font-size: calc(30 * var(--u));
    font-weight: 500;
    line-height: calc(44 * var(--u));
    letter-spacing: -0.02em;
  }

  :global([data-layout='tall']) .time {
    font-size: calc(38 * var(--u));
    line-height: calc(52 * var(--u));
  }

  :global([data-layout~='turned']) .time {
    font-size: calc(46 * var(--u));
  }
</style>
