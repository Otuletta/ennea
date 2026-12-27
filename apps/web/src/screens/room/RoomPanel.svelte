<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { Attachment } from 'svelte/attachments';

  import Bar from '../../components/Bar.svelte';
  import BarButton from '../../components/BarButton.svelte';
  import Layer from '../../components/Layer.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { rise } from '../../components/transitions';
  import { layout } from '../../layout/layout.svelte';
  import type { Room } from '../../room/room.svelte';
  import { LEVELS, MODES, clock, text } from '../../text';

  interface Props {
    title: string;
    room?: Room;
    step?: string;
    onback?: () => void;
    onclose: () => void;
    children: Snippet;
  }

  let { title, room, step, onback, onclose, children }: Props = $props();

  const match = $derived(room?.match);
  const now = $derived.by(() => {
    if (!room) return null;
    const mode = MODES[room.mode];
    if (!match)
      return [`${mode}, ${LEVELS[room.settings.level]}`, text.playersIn(room.present.length)];
    const left = match.untilEnd === null ? match.seconds : Math.ceil(match.untilEnd / 1000);
    const standing = room.mode === 'coop' ? '' : text.placeNow(match.place, match.ranking.length);
    return [`${mode}, ${clock(left)}`, standing];
  });

  const focusEachStep: Attachment<HTMLElement> = (panel) => {
    if (step) panel.focus();
  };

  function closeWithEscape(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    onclose();
  }
</script>

{#if layout.name !== 'wide'}
  <Layer label={title} {onclose}>
    <div class="full">
      <Bar>
        {#if onback}<BarButton icon="back" label={text.back} onclick={onback} />{/if}
        <BarButton icon="close" label={text.close} onclick={onclose} />
        <ThemeButton />
      </Bar>
      <div class="head">
        <h2>{title}</h2>
        {#if now}<p><span>{now[0]}</span><span>{now[1]}</span></p>{/if}
      </div>
      <div class="content">{@render children()}</div>
    </div>
  </Layer>
{:else}
  <div
    class="panel"
    role="dialog"
    tabindex="-1"
    aria-label={title}
    onkeydown={closeWithEscape}
    {@attach focusEachStep}
    in:rise={{ duration: 260 }}
  >
    <header>
      {#if onback}<RoundButton icon="back" label={text.back} onclick={onback} />{/if}
      <h2>{title}</h2>
      <RoundButton icon="close" label={text.close} onclick={onclose} />
    </header>
    <div class="content">{@render children()}</div>
  </div>
{/if}

<style>
  .panel {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    outline: none;
  }

  header {
    display: flex;
    flex: none;
    align-items: center;
    height: calc(56 * var(--u));
    margin: calc(-4 * var(--u)) calc(-10 * var(--u)) calc(14 * var(--u)) 0;
  }

  header:has(:global(button:first-child)) {
    margin-left: calc(-14 * var(--u));
  }

  h2 {
    flex: 1;
    min-width: 0;
    margin: 0;
    overflow: hidden;
    font-size: calc(46 * var(--u));
    font-weight: 300;
    line-height: 1.15;
    letter-spacing: -0.04em;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .content {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
  }

  .full {
    display: flex;
    flex-direction: column;
    width: min(100vw, calc(520 * var(--u)));
    height: 100%;
    margin: 0 auto;
    padding: env(safe-area-inset-top) 0
      max(calc(env(safe-area-inset-bottom) + 2 * var(--u)), calc(18 * var(--u)));
  }

  .full .head,
  .full .content {
    margin: 0 calc(18 * var(--u));
  }

  .full .head {
    padding: calc(2 * var(--u)) calc(2 * var(--u)) 0;
  }

  .full h2 {
    margin-left: -0.03em;
    font-size: calc(44 * var(--u));
    line-height: calc(50 * var(--u));
  }

  .full .content {
    margin-top: calc(18 * var(--u));
  }

  p {
    display: flex;
    justify-content: space-between;
    margin: calc(4 * var(--u)) 0 0;
    color: var(--soft);
    font-size: max(14px, calc(16 * var(--u)));
    font-variant-numeric: tabular-nums;
    line-height: 1.38;
  }

  :global([data-layout~='turned']) .full {
    position: relative;
    width: min(100vw, calc(844 * var(--u)));
    padding: calc(4 * var(--u)) max(env(safe-area-inset-right), calc(24 * var(--u)))
      max(env(safe-area-inset-bottom), calc(12 * var(--u)))
      max(env(safe-area-inset-left), calc(24 * var(--u)));

    & > :global(header) {
      height: calc(50 * var(--u));
      margin: 0 calc(-10 * var(--u)) 0 0;
      padding: 0;
    }

    & .head {
      position: absolute;
      top: calc(4 * var(--u));
      display: flex;
      align-items: center;
      height: calc(50 * var(--u));
      right: max(calc(env(safe-area-inset-right) + 150px), calc(170 * var(--u)));
      left: max(calc(env(safe-area-inset-left) + 44 * var(--u)), calc(68 * var(--u)));
      margin: 0;
      padding: 0;
    }

    & h2 {
      flex: 0 1 auto;
      font-size: calc(30 * var(--u));
      line-height: 1.2;
    }

    & p {
      flex: 0 1 auto;
      gap: calc(16 * var(--u));
      min-width: 0;
      margin: 0 0 0 calc(20 * var(--u));
      overflow: hidden;
      font-size: max(12.5px, calc(14.5 * var(--u)));
      white-space: nowrap;
    }

    & .content {
      margin: calc(8 * var(--u)) 0 0;
    }
  }
</style>
