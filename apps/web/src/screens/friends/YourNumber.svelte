<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import { Sharing } from '../../components/sharing.svelte';
  import { friends } from '../../friends/friends.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { addressOf } from '../../navigation/router.svelte';
  import { COPY_LABELS, text } from '../../text';

  let { titled = false }: { titled?: boolean } = $props();

  const link = new Sharing();

  const number = $derived(friends.view?.number ?? '');
  const url = $derived(addressOf({ screen: 'friends', number }));
  const label = $derived(layout.isPhone ? text.shareLink : text.copyLink);

  function share() {
    if (layout.isPhone) void link.share({ title: text.addMe, url });
    else void link.copy(url);
  }
</script>

{#if number}
  <div class={['yours', { titled }]}>
    {#if titled}<h2>{text.yourNumber}</h2>{/if}
    <output aria-label={number}>{number.match(/.{3}/g)?.join(' ')}</output>
    <button aria-label={label} title={label} onclick={share}>
      <Icon name={link.state === 'done' ? 'check' : layout.isPhone ? 'share' : 'link'} size={28} />
    </button>
    <span aria-live="polite">{link.state === 'idle' ? '' : COPY_LABELS[link.state]}</span>
  </div>
{/if}

<style>
  .yours {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    font-size: max(16px, calc(19 * var(--u)));
  }

  .titled {
    margin-top: calc(18 * var(--u));
    font-size: calc(34 * var(--u));
  }

  h2 {
    flex-basis: 100%;
    margin: 0;
    font-size: max(13px, calc(22 * var(--u)));
    line-height: 1.2;
    color: var(--soft);
  }

  output {
    font-variant-numeric: tabular-nums;
    line-height: 1.2;
    white-space: nowrap;
    user-select: all;
    -webkit-user-select: all;
  }

  button {
    display: grid;
    place-items: center;
    width: max(44px, calc(54 * var(--u)));
    height: max(44px, calc(54 * var(--u)));
    border-radius: 50%;
    transition: background 0.2s ease;
  }

  @media (hover: hover) {
    button:hover {
      background: var(--chip);
    }
  }

  span {
    font-size: max(13px, calc(20 * var(--u)));
    color: var(--soft);
  }

  .yours:not(.titled) span {
    position: absolute;
    clip-path: inset(50%);
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .titled {
    margin-top: calc(10 * var(--u));
    font-size: calc(24 * var(--u));

    & h2 {
      font-size: max(13px, calc(15 * var(--u)));
    }
  }

  :global([data-layout~='turned']) .titled {
    margin-top: calc(6 * var(--u));
    font-size: calc(22 * var(--u));

    & h2 {
      font-size: max(12px, calc(14 * var(--u)));
    }
  }
</style>
