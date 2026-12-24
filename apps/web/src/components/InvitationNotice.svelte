<script lang="ts">
  import type { Invitation } from '@sudoku/model';

  import { friends } from '../friends/friends.svelte';
  import { router } from '../navigation/router.svelte';
  import { text } from '../text/es';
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
    top: calc(5 * var(--u));
    left: 50%;
    display: flex;
    align-items: center;
    height: max(42px, calc(48 * var(--u)));
    padding-left: calc(24 * var(--u));
    border-radius: calc(40 * var(--u));
    background: var(--lens);
    color: var(--lens-ink);
    box-shadow: 0 calc(12 * var(--u)) calc(40 * var(--u)) var(--shade);
    font-size: max(14px, calc(18 * var(--u)));
    font-weight: 550;
    translate: -50%;
  }

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .enter {
    height: calc(100% - 10px);
    margin-left: calc(18 * var(--u));
    padding: 0 calc(20 * var(--u));
    border-radius: calc(40 * var(--u));
    background: color-mix(in srgb, currentColor 14%, transparent);
    font-weight: 650;
  }

  .refuse {
    display: grid;
    flex: none;
    place-items: center;
    width: max(42px, calc(48 * var(--u)));
    height: 100%;
  }

  button:focus-visible {
    outline-color: currentColor;
    outline-offset: -3px;
  }

  :global([data-layout='tall']) .invitation {
    top: calc(96 * var(--u));
  }

  :global([data-layout~='upright']) .invitation {
    top: calc(env(safe-area-inset-top) + 4 * var(--u));
    right: calc(12 * var(--u));
    left: calc(12 * var(--u));
    height: max(48px, calc(60 * var(--u)));
    font-size: max(14px, calc(20 * var(--u)));
    translate: none;

    span {
      flex: 1;
    }
  }

  :global([data-layout~='turned']) .invitation {
    height: max(44px, calc(56 * var(--u)));
  }
</style>
