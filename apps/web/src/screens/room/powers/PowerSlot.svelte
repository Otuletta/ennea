<script lang="ts">
  import Icon from '../../../components/Icon.svelte';
  import ToolButton from '../../../components/ToolButton.svelte';
  import { land } from '../../../components/transitions';
  import { layout } from '../../../layout/layout.svelte';
  import { SHORTCUTS } from '../../../play/keyboard';
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import { powersText as text } from '../../../text/powers';

  interface Props {
    arsenal: Arsenal;
    disabled?: boolean;
    onuse: () => void;
  }

  let { arsenal, disabled = false, onuse }: Props = $props();

  const { held, hand } = $derived(arsenal);
  const boost = $derived(held && arsenal.describe(held));
  const charge = $derived(held ? 1 : (hand?.charge ?? 0) / (hand?.needed ?? 1));
  const progress = $derived([hand?.charge ?? 0, hand?.needed ?? 0] as const);
  const name = $derived.by(() => {
    if (!boost) return layout.isPhone ? text.chargeShort(...progress) : text.power;
    return held === 'counterattack' && layout.isTurned ? text.shortCounterattack : boost.name;
  });
  const label = $derived(
    boost ? text.use(boost.name) : `${text.power}, ${text.charge(...progress)}`,
  );
</script>

{#if layout.isPhone}
  <ToolButton
    stacked
    icon={held ?? 'power'}
    label={name}
    name={label}
    title={boost?.detail ?? text.about}
    anchor="slot"
    {charge}
    {disabled}
    onclick={onuse}
  />
{:else}
  <button
    class={['slot', { full: held }]}
    aria-label={label}
    aria-keyshortcuts={SHORTCUTS.power.keys}
    {disabled}
    onclick={onuse}
  >
    <i data-anchor="slot" style:--charge={charge}>
      {#key held}<span in:land><Icon name={held ?? 'power'} size={38} /></span>{/key}
      <kbd aria-hidden="true">{SHORTCUTS.power.shown}</kbd>
    </i>
    <span class="about">
      <strong>{name}</strong>
      <small>{boost?.detail ?? text.charge(...progress)}</small>
    </span>
  </button>
{/if}

<style>
  .slot {
    display: flex;
    align-items: center;
    gap: calc(16 * var(--u));
    width: 100%;
    margin-top: calc(26 * var(--u));
    text-align: left;
    transition: opacity 0.3s ease;
  }

  .slot:disabled {
    opacity: 0.38;
  }

  i {
    position: relative;
    display: grid;
    flex: none;
    place-items: center;
    width: max(52px, calc(84 * var(--u)));
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--chip);
    color: var(--soft);
    font-style: normal;
    transition:
      background 0.3s ease,
      color 0.3s ease,
      transform 0.28s var(--bounce);
  }

  i::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: conic-gradient(var(--gold) calc(var(--charge) * 1turn), var(--rule) 0);
    mask: radial-gradient(closest-side, transparent calc(100% - 4px), #000 calc(100% - 3.5px));
  }

  i > span {
    grid-area: 1 / 1;
  }

  .full i {
    background: var(--lens);
    color: var(--lens-ink);
    animation: beckon 2.4s ease-in-out infinite;
  }

  kbd {
    position: absolute;
    right: calc(-4 * var(--u));
    bottom: calc(-2 * var(--u));
    display: none;
    min-width: 1.6em;
    padding: 0 0.4em;
    border-radius: 0.5em;
    background: var(--sheet-solid);
    box-shadow: inset 0 0 0 1px var(--rule);
    color: var(--soft);
    font: inherit;
    font-size: max(11px, calc(13 * var(--u)));
    font-weight: 550;
    line-height: 1.4;
    text-align: center;
  }

  @media (hover: hover) and (pointer: fine) and (min-width: 1200px) {
    :global([data-layout='wide']) kbd {
      display: block;
    }
  }

  @media (hover: hover) {
    .slot:enabled:hover i {
      transform: scale(1.05);
    }
  }

  .slot:enabled:active i {
    transform: scale(0.94);
  }

  .about {
    min-width: 0;
  }

  strong {
    display: block;
    font-size: max(16px, calc(25 * var(--u)));
    font-weight: 550;
    line-height: 1.2;
    color: var(--ink);
  }

  small {
    display: block;
    font-size: max(13px, calc(17 * var(--u)));
    line-height: 1.3;
    color: var(--soft);
    text-wrap: pretty;
  }

  :global([data-layout='tall']) {
    .slot {
      position: absolute;
      right: 0;
      bottom: calc(14 * var(--u));
      flex-direction: column;
      gap: calc(6 * var(--u));
      width: calc(150 * var(--u));
      margin: 0;
      text-align: center;
    }

    strong {
      font-size: max(14px, calc(20 * var(--u)));
    }

    .full small {
      display: none;
    }
  }

  @keyframes beckon {
    50% {
      box-shadow: 0 0 calc(34 * var(--u)) color-mix(in srgb, var(--gold) 72%, transparent);
    }
  }
</style>
