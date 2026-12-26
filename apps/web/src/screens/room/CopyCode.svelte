<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import { Sharing } from '../../components/sharing.svelte';
  import { COPY_LABELS, text } from '../../text';

  let { code }: { code: string } = $props();

  const sharing = new Sharing();

  const label = $derived(sharing.state === 'idle' ? text.copyCode : COPY_LABELS[sharing.state]);
</script>

<h1 aria-label={text.invited(code)}>{code.slice(0, 3)}<span></span>{code.slice(3)}</h1>
<button aria-label={label} title={label} onclick={() => sharing.copy(code)}>
  <Icon name={sharing.state === 'done' ? 'check' : 'copy'} size={36} />
</button>

<style>
  h1 {
    margin: 0;
    font-size: calc(92 * var(--u));
    line-height: 1.1;
    letter-spacing: -0.01em;
    white-space: nowrap;
  }

  h1 span {
    display: inline-block;
    width: 0.22em;
  }

  button {
    display: grid;
    place-items: center;
    width: max(44px, calc(60 * var(--u)));
    height: max(44px, calc(60 * var(--u)));
    border-radius: 50%;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) h1 {
    font-size: calc(44 * var(--u));
  }
</style>
