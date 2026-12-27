<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import { dissolve, land } from '../../components/transitions';
  import { text } from '../../text';

  let { onresume }: { onresume: () => void } = $props();
</script>

<button class="veil" aria-label={text.resume} onclick={onresume}>
  <span class="play" in:land={{ delay: 120 }} out:dissolve><Icon name="playing" size={72} /></span>
</button>

<style>
  .veil {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
  }

  .veil:focus-visible {
    outline-offset: calc(-12 * var(--u));
    border-radius: calc(40 * var(--u));
  }

  .play {
    display: grid;
    place-items: center;
    width: calc(148 * var(--u));
    height: calc(148 * var(--u));
    border-radius: 50%;
    background: var(--fill);
    color: var(--on);
    transition: transform 0.3s var(--bounce);
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .play {
    width: calc(104 * var(--u));
    height: calc(104 * var(--u));

    & > :global(svg) {
      width: 50%;
      height: 50%;
    }
  }

  @media (hover: hover) {
    .veil:hover .play {
      transform: scale(1.06);
    }
  }
</style>
