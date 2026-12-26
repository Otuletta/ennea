<script lang="ts">
  import type { Invitation } from '@sudoku/model';

  import { friends } from '../friends/friends.svelte';
  import { router } from '../navigation/router.svelte';
  import { text } from '../text';
  import Icon from './Icon.svelte';
  import { rise } from './transitions';

  let { invitation }: { invitation: Invitation } = $props();

  function refuse() {
    friends.act({ type: 'dismiss', room: invitation.room }).catch(() => undefined);
  }
</script>

<div class="invitation" role="alert" transition:rise|global={{ distance: -30 }}>
  <span>{text.invitesYou(invitation.host || text.nameless)}</span>
  <button class="enter" onclick={() => router.go({ screen: 'room', code: invitation.room })}>
    {text.enter}
  </button>
  <button class="refuse" aria-label={text.notNow} title={text.notNow} onclick={refuse}>
    <Icon name="close" size={22} />
  </button>
</div>

<style>
  .invitation {
    position: fixed;
    z-index: 4;
    top: calc(24 * var(--u));
    left: 50%;
    display: flex;
    align-items: center;
    max-width: calc(100vw - 20 * var(--u));
    height: max(48px, calc(68 * var(--u)));
    padding-left: calc(30 * var(--u));
    border-radius: 999px;
    background: var(--fill);
    color: var(--on);
    font-size: max(15px, calc(22 * var(--u)));
    translate: -50%;
  }

  span {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .enter {
    height: calc(100% - 10px);
    min-height: 44px;
    margin-left: calc(18 * var(--u));
    padding: 0 calc(22 * var(--u));
    border-radius: 999px;
    background: color-mix(in srgb, currentColor 16%, transparent);
  }

  .refuse {
    display: grid;
    flex: none;
    place-items: center;
    width: max(46px, calc(62 * var(--u)));
    height: 100%;
  }

  button:focus-visible {
    outline-color: currentColor;
    outline-offset: -3px;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .invitation {
    top: calc(env(safe-area-inset-top) + 8 * var(--u));
    height: max(50px, calc(56 * var(--u)));
    padding-left: calc(22 * var(--u));
    font-size: max(14px, calc(17 * var(--u)));
  }

  :global([data-layout~='upright']) .invitation {
    width: calc(100vw - 20 * var(--u));
  }
</style>
