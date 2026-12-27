<script lang="ts">
  import type { Invitation } from '@sudoku/model';

  import { friends } from '../friends/friends.svelte';
  import { layout } from '../layout/layout.svelte';
  import { router } from '../navigation/router.svelte';
  import { tintOf } from '../room/colors';
  import { sound } from '../sound/sound.svelte';
  import { text } from '../text';
  import Figures from './Figures.svelte';
  import { initialOf } from './glyphs';
  import { rise } from './transitions';

  let { invitation }: { invitation: Invitation } = $props();

  $effect(() => sound.play('join'));

  function refuse() {
    friends.act({ type: 'dismiss', room: invitation.room }).catch(() => undefined);
  }
</script>

<div class="invitation" role="alert" transition:rise|global={{ distance: -30 }}>
  <Figures
    size={layout.isPhone ? 56 : 74}
    figures={[{ glyph: initialOf(invitation.host), color: tintOf(1) }]}
  />
  <span>{text.invitesYou(invitation.host || text.nameless)}</span>
  <button onclick={refuse}>{text.notNow}</button>
  <button class="enter" onclick={() => router.go({ screen: 'room', code: invitation.room })}>
    {text.enter}
  </button>
</div>

<style>
  .invitation {
    position: fixed;
    z-index: 6;
    top: calc(100 * var(--u));
    right: max(calc(56 * var(--u)), calc(50vw - 664 * var(--u)));
    display: flex;
    align-items: center;
    gap: calc(12 * var(--u));
    max-width: calc(100vw - 28 * var(--u));
    padding: calc(20 * var(--u)) calc(20 * var(--u)) calc(20 * var(--u)) calc(34 * var(--u));
    border-radius: 99px;
    background: var(--sheet);
    box-shadow: 0 calc(14 * var(--u)) calc(46 * var(--u)) var(--shade);
    font-size: max(16px, calc(24 * var(--u)));
    font-weight: 600;
    line-height: 1.25;
  }

  span {
    flex: 1;
    min-width: 0;
    margin: 0 calc(28 * var(--u)) 0 calc(12 * var(--u));
    text-wrap: balance;
  }

  button {
    flex: none;
    height: max(46px, calc(68 * var(--u)));
    padding: 0 calc(32 * var(--u));
    border-radius: 99px;
    background: var(--chip);
    font-size: max(16px, calc(22 * var(--u)));
    font-weight: 600;
    white-space: nowrap;
    transition: scale 0.28s var(--bounce);
  }

  button:active {
    scale: 0.96;
  }

  .enter {
    background: var(--fill);
    color: var(--on);
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .invitation {
    top: calc(env(safe-area-inset-top) + 60 * var(--u));
    right: calc(14 * var(--u));
    padding: calc(14 * var(--u)) calc(14 * var(--u)) calc(14 * var(--u)) calc(22 * var(--u));
    font-size: max(16px, calc(17.5 * var(--u)));

    & button {
      height: max(44px, calc(48 * var(--u)));
      padding: 0 calc(22 * var(--u));
      font-size: max(15px, calc(17 * var(--u)));
    }
  }

  :global([data-layout~='upright']) .invitation {
    left: calc(14 * var(--u));
    flex-wrap: wrap;
    border-radius: calc(28 * var(--u));

    & span {
      flex: 1 1 60%;
      margin: 0 0 0 calc(6 * var(--u));
    }

    & button {
      flex: 1;
    }
  }
</style>
