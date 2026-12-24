<script lang="ts">
  import { rise } from '../../components/transitions';
  import { text } from '../../text/es';

  let { milliseconds }: { milliseconds: number } = $props();
</script>

<div class="frozen" role="status" in:rise>
  <span>{text.frozen}</span>
  <strong>{text.seconds(Math.ceil(milliseconds / 1000))}</strong>
</div>

<style>
  .frozen {
    align-self: center;
    justify-self: start;
    padding-left: calc(15 * var(--u));
  }

  span {
    display: block;
    font-size: max(15px, calc(22 * var(--u)));
    font-weight: 600;
  }

  strong {
    font-size: calc(78 * var(--u));
    font-weight: 200;
    line-height: 1.1;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
  }

  :global([data-layout~='turned']) .frozen {
    align-self: end;
  }
</style>
