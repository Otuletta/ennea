<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import Pill from '../../components/Pill.svelte';
  import ShareButton from '../../components/ShareButton.svelte';
  import { Sharing } from '../../components/sharing.svelte';
  import { rise } from '../../components/transitions';
  import { friends } from '../../friends/friends.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { pathOf } from '../../navigation/router.svelte';
  import { COPY_LABELS, text } from '../../text/es';

  const link = new Sharing();

  const number = $derived(friends.view?.number ?? '');
  const url = $derived(new URL(pathOf({ screen: 'friends', number }), location.href).href);
</script>

{#if number}
  <section in:rise|global={{ delay: 120 }}>
    <div>
      <h2>{text.yourNumber}</h2>
      <output aria-label={number}>
        {#each number.match(/.{3}/g) as group, index (index)}<span>{group}</span>{/each}
      </output>
    </div>
    {#if layout.isPhone}
      <ShareButton
        isCopied={link.state === 'done'}
        onshare={() => link.share({ title: text.addMe, url })}
      />
    {:else}
      <Pill onclick={() => link.copy(url)}>
        <Icon name={link.state === 'done' ? 'check' : 'link'} size={22} />
        <span aria-live="polite">
          {link.state === 'idle' ? text.copyLink : COPY_LABELS[link.state]}
        </span>
      </Pill>
    {/if}
  </section>
{/if}

<style>
  section {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: calc(22 * var(--u));
  }

  h2 {
    margin: 0 0 calc(6 * var(--u));
    font-size: max(13px, calc(16 * var(--u)));
    font-weight: inherit;
    text-align: right;
    color: var(--soft);
  }

  output {
    display: flex;
    gap: 0.3em;
    font-size: calc(46 * var(--u));
    font-weight: 300;
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
    user-select: all;
    -webkit-user-select: all;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    section {
      flex: 1;
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }

    h2 {
      text-align: left;
    }
  }

  :global([data-layout~='upright']) {
    section {
      margin-top: calc(16 * var(--u));
      padding: 0 calc(5 * var(--u)) 0 calc(15 * var(--u));
    }

    output {
      font-size: calc(48 * var(--u));
    }
  }

  :global([data-layout~='turned']) {
    section {
      gap: calc(12 * var(--u));
    }

    output {
      font-size: calc(36 * var(--u));
    }
  }
</style>
