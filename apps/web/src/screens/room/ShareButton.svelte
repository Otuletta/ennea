<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import { text } from '../../text/es';

  let { isCopied, onshare }: { isCopied: boolean; onshare: () => void } = $props();
</script>

<button aria-label={text.shareLink} title={text.shareLink} onclick={onshare}>
  <Icon name={isCopied ? 'check' : 'share'} size={30} />
</button>

<style>
  button {
    display: grid;
    place-items: center;
    width: max(48px, calc(70 * var(--u)));
    height: max(48px, calc(70 * var(--u)));
    border-radius: 50%;
    background: var(--lens);
    color: var(--lens-ink);
    transition: transform 0.28s var(--bounce);
  }

  button:active {
    transform: scale(0.94);
  }
</style>
