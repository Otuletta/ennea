<script lang="ts">
  let { amount }: { amount: number } = $props();
</script>

<small aria-hidden="true">{amount > 9 ? '9+' : amount}</small>

<style>
  small {
    position: absolute;
    top: 8%;
    right: 6%;
    min-width: 1.5em;
    padding: 0 0.3em;
    border-radius: 1em;
    background: var(--accent);
    color: #1b2a36;
    font-size: max(11px, calc(14 * var(--u)));
    line-height: 1.5;
    text-align: center;
  }
</style>
