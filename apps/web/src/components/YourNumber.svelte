<script lang="ts">
  import { friends } from '../friends/friends.svelte';
  import { layout } from '../layout/layout.svelte';
  import { addressOf } from '../navigation/router.svelte';
  import { COPY_LABELS, text } from '../text';
  import RoundButton from './RoundButton.svelte';
  import { Sharing } from './sharing.svelte';

  const sharing = new Sharing();

  const number = $derived(friends.view?.number ?? '');
  const spaced = $derived(number.match(/.{3}/g)?.join(' ') ?? '');
  const url = $derived(addressOf({ screen: 'friends', number }));
</script>

{#if number}
  <div class="yours lead">
    <small>{text.yourNumber}</small>
    <output aria-label={number}>{spaced}</output>
    <RoundButton
      filled
      icon={sharing.state === 'done' ? 'check' : 'copy'}
      label={text.copyNumber}
      onclick={() => sharing.copy(spaced)}
    />
    <RoundButton
      filled
      icon={layout.isPhone ? 'share' : 'link'}
      label={layout.isPhone ? text.shareLink : text.copyLink}
      onclick={() =>
        layout.isPhone ? sharing.share({ title: text.addMe, url }) : sharing.copy(url)}
    />
    <span role="status">{sharing.state === 'idle' ? '' : COPY_LABELS[sharing.state]}</span>
  </div>
{/if}

<style>
  .yours {
    display: flex;
    align-items: center;
    gap: calc(12 * var(--u));
    white-space: nowrap;
  }

  small {
    color: var(--soft);
    font-size: max(15px, calc(22 * var(--u)));
  }

  output {
    margin: 0 calc(6 * var(--u)) 0 calc(4 * var(--u));
    color: var(--figure);
    font-family: var(--figures);
    font-size: calc(46 * var(--u));
    line-height: 1;
    user-select: all;
    -webkit-user-select: all;
  }

  span {
    position: absolute;
    clip-path: inset(50%);
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .yours {
    flex: none;
    gap: calc(8 * var(--u));
    padding: 0 calc(2 * var(--u));

    & small {
      margin-right: auto;
      font-size: max(14px, calc(16 * var(--u)));
    }

    & output {
      margin: 0;
      font-size: calc(26 * var(--u));
    }
  }

  :global([data-layout~='turned']) .yours {
    gap: calc(8 * var(--u));

    & small {
      font-size: max(13px, calc(14.5 * var(--u)));
    }

    & output {
      font-size: calc(24 * var(--u));
    }
  }
</style>
