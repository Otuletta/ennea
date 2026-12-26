<script lang="ts">
  interface Props {
    title: string;
    time: string;
    detail: string;
    achieved: string;
  }

  let { title, time, detail, achieved }: Props = $props();
</script>

<div class="finish" role="status" style:--letters={title.length}>
  <h1>{title}</h1>
  <strong>{time}</strong>
  <p>{detail}</p>
  <p class="achieved">{achieved}</p>
</div>

<style>
  .finish {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: baseline;
    column-gap: calc(40 * var(--u));
  }

  h1,
  strong {
    margin: 0 0 0 calc(-4 * var(--u));
    font-size: calc(min(104, 1200 / var(--letters)) * var(--u));
    line-height: 1.04;
    letter-spacing: -0.028em;
    white-space: nowrap;
  }

  strong {
    font-size: calc(104 * var(--u));
    font-variant-numeric: tabular-nums;
    text-align: right;
  }

  p {
    margin: calc(10 * var(--u)) 0 0;
    font-size: max(14px, calc(25 * var(--u)));
    line-height: 1.35;
    text-wrap: balance;
  }

  .achieved {
    max-width: calc(560 * var(--u));
    text-align: right;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .finish {
      column-gap: calc(16 * var(--u));
    }

    h1,
    strong {
      margin-left: calc(-1 * var(--u));
      font-size: calc(min(46, 480 / var(--letters)) * var(--u));
    }

    p {
      grid-column: 1 / -1;
      margin-top: calc(4 * var(--u));
      font-size: max(14px, calc(18 * var(--u)));
      text-wrap: pretty;
    }

    .achieved {
      max-width: none;
      margin-top: 0;
      text-align: left;
    }
  }

  :global([data-layout~='turned']) {
    h1,
    strong {
      font-size: calc(min(46, 560 / var(--letters)) * var(--u));
    }

    p {
      margin-top: calc(3 * var(--u));
      font-size: max(13px, calc(16 * var(--u)));
    }

    .achieved {
      max-width: calc(330 * var(--u));
    }
  }
</style>
