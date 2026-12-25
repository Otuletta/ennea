<script lang="ts">
  let { amount }: { amount: number } = $props();
</script>

<small aria-hidden="true">{amount > 9 ? '9+' : amount}</small>

<style>
  small {
    position: absolute;
    top: 4%;
    right: 2%;
    min-width: 1.6em;
    padding: 0 0.35em;
    border-radius: 1em;
    background: var(--amber);
    color: var(--amber-ink);
    font-size: max(10px, calc(13 * var(--u)));
    font-style: normal;
    font-weight: 750;
    line-height: 1.6;
    text-align: center;
  }
</style>
