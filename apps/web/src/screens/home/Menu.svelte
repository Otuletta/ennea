<script lang="ts">
  import { account } from '../../account/account.svelte';
  import Icon from '../../components/Icon.svelte';
  import { currentDay } from '../../daily/current-day';
  import { dailyGame, hasDailyGame } from '../../daily/daily-game.svelte';
  import { dailyRecord } from '../../daily/record.svelte';
  import { friends } from '../../friends/friends.svelte';
  import { router, type Route } from '../../navigation/router.svelte';
  import { courseText, text } from '../../text';

  const day = $derived(currentDay());
  const isDailyDone = $derived(dailyRecord.has(day));
  const streak = $derived(dailyRecord.streakOn(day).length);
  const online = $derived(friends.accepted.filter(({ isOnline }) => isOnline).length);

  const go = (route: Route) => () => router.go(route);

  function playDaily() {
    if (isDailyDone) return router.go({ screen: 'calendar' });
    if (hasDailyGame(day)) dailyGame()?.resume();
    router.go({ screen: 'daily' });
  }
</script>

<nav aria-label={text.moreWays}>
  <button onclick={go({ screen: 'course' })}>{courseText.learn}</button>
  <button aria-label={text.dailyState(isDailyDone, streak)} onclick={playDaily}>
    {text.dailyShort}
    {#if streak > 1}
      <small><Icon name="streak" size={22} />{streak}</small>
    {:else if isDailyDone}
      <small><Icon name="check" size={24} /></small>
    {/if}
  </button>
  <button onclick={go({ screen: 'friends' })}>
    {text.friends}
    {#if friends.requests > 0}
      <small class="news" aria-label={text.pendingRequests(friends.requests)}>
        {friends.requests}
      </small>
    {:else if online > 0}
      <small aria-label={text.onlineNow(online)}><i></i>{online}</small>
    {/if}
  </button>
  <button onclick={go({ screen: 'records' })}>{text.records}</button>
  {#if account.isOffered}
    <button onclick={go({ screen: 'account' })}>{text.account}</button>
  {/if}
  <button onclick={go({ screen: 'settings' })}>{text.settings}</button>
</nav>

<style>
  nav {
    display: grid;
    justify-items: start;
    gap: calc(6 * var(--u));
    margin-left: calc(-3 * var(--u));
  }

  button {
    display: flex;
    align-items: center;
    gap: calc(18 * var(--u));
    height: max(44px, calc(92 * var(--u)));
    font-size: calc(64 * var(--u));
    line-height: 1;
    letter-spacing: -0.02em;
    white-space: nowrap;
    transition: translate 0.3s var(--glide);
  }

  small {
    display: flex;
    align-items: center;
    gap: calc(5 * var(--u));
    margin-top: calc(12 * var(--u));
    font-size: max(14px, calc(26 * var(--u)));
    letter-spacing: 0;
  }

  i {
    width: calc(12 * var(--u));
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--coral);
  }

  .news {
    justify-content: center;
    min-width: 1.6em;
    height: 1.6em;
    padding: 0 0.4em;
    border-radius: 1em;
    background: var(--coral);
    color: #1b2a36;
  }

  @media (hover: hover) {
    button:hover {
      translate: calc(8 * var(--u));
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    nav {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      justify-items: stretch;
      gap: calc(10 * var(--u));
      margin: 0;
    }

    button {
      justify-content: center;
      height: max(48px, calc(60 * var(--u)));
      gap: calc(9 * var(--u));
      border-radius: 999px;
      background: var(--chip);
      font-size: max(15px, calc(21 * var(--u)));
      letter-spacing: 0;
      translate: none;
    }

    button:first-child:nth-last-child(odd) {
      grid-column: 1 / -1;
    }

    small {
      margin: 0;
      font-size: max(13px, calc(18 * var(--u)));
    }

    i {
      width: calc(9 * var(--u));
    }
  }

  :global([data-layout~='turned']) nav {
    width: calc(270 * var(--u));
    gap: calc(8 * var(--u));

    & button {
      height: max(44px, calc(52 * var(--u)));
      font-size: max(14px, calc(18 * var(--u)));
    }
  }
</style>
