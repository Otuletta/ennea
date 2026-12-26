<script lang="ts">
  let { time, urgent = false }: { time: string; urgent?: boolean } = $props();
</script>

<div class={['time', { urgent }]} role="timer" aria-label={time}>{time}</div>

<style>
  .time {
    font-size: calc(var(--time, 74) * var(--u));
    font-variant-numeric: tabular-nums;
    line-height: 1;
    letter-spacing: -0.025em;
    white-space: nowrap;
    transition: color 0.4s ease;
  }

  .urgent {
    color: var(--wrong);
  }

  :global([data-layout='wide'] main.shared) .time {
    --time: 56;
  }

  :global([data-layout='wide'] main.shared.plain) .time {
    --time: 104;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .time {
    --time: 34;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright']) main.shared) .time {
    --time: 28;
  }

  :global([data-layout~='turned'] main) .time {
    --time: 46;
  }
</style>
