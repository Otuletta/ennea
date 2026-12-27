<script lang="ts">
  import Badge from '../../components/Badge.svelte';
  import Icon from '../../components/Icon.svelte';
  import type { IconName } from '../../components/icons';
  import { friends } from '../../friends/friends.svelte';
  import { router, type Route } from '../../navigation/router.svelte';
  import { courseText, text } from '../../text';

  interface Props {
    date: number;
    dailyLabel: string;
    isDaily: boolean;
    ondaily: () => void;
  }

  let { date, dailyLabel, isDaily, ondaily }: Props = $props();

  const online = $derived(friends.accepted.filter(({ isOnline }) => isOnline).length);
  const news = $derived(
    friends.requests > 0
      ? text.pendingRequests(friends.requests)
      : online > 0
        ? text.onlineNow(online)
        : null,
  );
</script>

{#snippet door(icon: IconName, label: string, route: Route, detail: string | null = null)}
  <button
    aria-label={detail ? `${label}, ${detail}` : label}
    data-tip={label}
    onclick={() => router.go(route)}
  >
    <Icon name={icon} size={28} />
    {#if detail}
      {#if friends.requests > 0}<Badge amount={friends.requests} />{:else}<i></i>{/if}
    {/if}
  </button>
{/snippet}

<nav aria-label={text.moreWays}>
  <button
    aria-label={dailyLabel}
    aria-pressed={isDaily}
    data-tip={text.dailyShort}
    onclick={ondaily}
  >
    <Icon name="day" size={28} caption={date} />
  </button>
  {@render door('online', text.online, { screen: 'online' })}
  {@render door('people', text.friends, { screen: 'friends' }, news)}
  {@render door('learn', courseText.learn, { screen: 'course' })}
  {@render door('trophy', text.records, { screen: 'records' })}
</nav>

<style>
  nav {
    display: flex;
    gap: calc(4 * var(--u));
  }

  button {
    display: grid;
    place-items: center;
    width: max(46px, calc(58 * var(--u)));
    height: max(46px, calc(58 * var(--u)));
    border-radius: 50%;
    transition:
      background 0.2s ease,
      color 0.2s ease;
  }

  button > :global(svg) {
    width: max(23px, calc(28 * var(--u)));
  }

  i {
    position: absolute;
    top: 20%;
    right: 18%;
    width: max(8px, calc(10 * var(--u)));
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--accent);
  }

  [aria-pressed='true'] {
    background: var(--fill);
    color: var(--on);
  }

  @media (hover: hover) {
    button:not([aria-pressed='true']):hover {
      background: var(--chip);
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) nav {
    justify-content: space-between;
    gap: 0;
  }

  :global([data-layout~='turned']) button {
    width: max(44px, calc(48 * var(--u)));
    height: max(44px, calc(48 * var(--u)));
  }
</style>
