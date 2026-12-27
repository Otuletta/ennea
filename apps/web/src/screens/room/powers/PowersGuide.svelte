<script lang="ts">
  import { untrack } from 'svelte';

  import type { Boost, Deck, Hazard } from '@sudoku/model';

  import Bar from '../../../components/Bar.svelte';
  import BarButton from '../../../components/BarButton.svelte';
  import Layer from '../../../components/Layer.svelte';
  import Painting from '../../../components/Painting.svelte';
  import PowerImage from '../../../components/PowerImage.svelte';
  import ThemeButton from '../../../components/ThemeButton.svelte';
  import { DEMOS } from '../../../effects/demos';
  import type { Look } from '../../../effects/look';
  import { prepare } from '../../../effects/pictures';
  import type { Brush } from '../../../effects/strokes';
  import { BOOSTS, HAZARDS, RESCUE, powersText as text, text as general } from '../../../text';

  type Power = Hazard | Boost;

  interface Props {
    deck?: Deck;
    isRescue: boolean;
    onclose: () => void;
  }

  const STILL = 0.45;

  let { deck, isRescue, onclose }: Props = $props();

  const hazards: Hazard[] = [
    'fog',
    'bomb',
    'lock',
    'burn',
    'blackout',
    'amnesia',
    'thinIce',
    'debt',
  ];
  const boosts: Boost[] = [
    'shield',
    'domino',
    'fever',
    'reveal',
    'spotlight',
    'counterattack',
    'mirror',
    'theft',
  ];
  const rare: Boost[] = ['autoNotes', 'blizzard', 'wildcard'];
  const groups: { title: string; detail?: string; powers: Power[] }[] = [
    { title: text.hazards, powers: hazards },
    { title: text.boosts, powers: boosts },
    { title: text.rare, detail: text.rareDetail, powers: rare },
  ];

  let chosen = $state<Power>(untrack(() => deck?.hazards[0] ?? 'burn'));

  const drawn = $derived(new Set<Power>(deck ? [...deck.hazards, ...deck.boosts] : []));
  const demo = $derived(DEMOS[chosen]);
  const described = $derived(
    isRescue && chosen === 'counterattack' ? RESCUE : { ...HAZARDS, ...BOOSTS }[chosen],
  );

  $effect(() => void prepare([chosen]));

  const nameOf = (power: Power) =>
    power === 'counterattack' ? text.shortCounterattack : { ...HAZARDS, ...BOOSTS }[power].name;

  const showing = (power: Power) => (brush: Brush, look: Look, seconds: number) =>
    DEMOS[power].draw(brush, look, seconds % DEMOS[power].length);
</script>

<Layer label={text.powers} {onclose}>
  <div class="guide">
    <Bar>
      <BarButton icon="close" label={general.close} onclick={onclose} />
      <ThemeButton />
    </Bar>

    <header>
      <h2>{text.powers}</h2>
      {#if deck}<p class="drawn">{text.inThisGame}</p>{:else}<p>{text.drawn}</p>{/if}
    </header>

    <div class="shown">
      <div class="demo">
        {#key chosen}
          <Painting width={440} still={demo.length * STILL} draw={showing(chosen)} />
        {/key}
      </div>
      <div class="about" aria-live="polite">
        <h3>{described.name}</h3>
        <p>{described.detail}</p>
      </div>
    </div>

    <div class="groups">
      {#each groups as { title, detail, powers } (title)}
        <section class={{ rare: detail }}>
          <div class="title">
            <h3>{title}</h3>
            {#if detail}<p>{detail}</p>{/if}
          </div>
          <ul>
            {#each powers as power (power)}
              <li>
                <button
                  class={{ drawn: drawn.has(power) }}
                  aria-pressed={power === chosen}
                  onclick={() => (chosen = power)}
                >
                  <PowerImage name={power} />
                  <span>{nameOf(power)}</span>
                </button>
              </li>
            {/each}
          </ul>
        </section>
      {/each}
    </div>
  </div>
</Layer>

<style>
  .guide {
    position: relative;
    width: min(100vw, calc(1440 * var(--u)));
    height: 100%;
    margin: 0 auto;
  }

  header {
    position: absolute;
    top: calc(100 * var(--u));
    right: calc(56 * var(--u));
    left: calc(56 * var(--u));
    display: flex;
    align-items: baseline;
    justify-content: space-between;
  }

  h2 {
    margin: 0 0 0 -0.04em;
    font-size: calc(66 * var(--u));
    font-weight: 300;
    line-height: 1;
    letter-spacing: -0.045em;
  }

  p {
    margin: 0;
    color: var(--soft);
    font-size: max(15px, calc(23 * var(--u)));
    line-height: 1.38;
    text-wrap: pretty;
  }

  p.drawn {
    display: flex;
    align-items: center;
  }

  p.drawn::before,
  button.drawn::after {
    content: '';
    width: calc(10 * var(--u));
    height: calc(10 * var(--u));
    border-radius: 50%;
    background: var(--accent);
  }

  p.drawn::before {
    margin-right: calc(12 * var(--u));
  }

  .shown {
    position: absolute;
    top: calc(50% - 254 * var(--u));
    left: calc(56 * var(--u));
    width: calc(448 * var(--u));
  }

  .demo {
    width: calc(448 * var(--u));
    height: calc(448 * var(--u));
    overflow: hidden;
    border-radius: calc(38 * var(--u));
    background: var(--cell);
    box-shadow: 0 calc(10 * var(--u)) calc(30 * var(--u)) var(--shade);
  }

  .about h3 {
    margin: calc(34 * var(--u)) 0 calc(12 * var(--u));
    font-size: calc(54 * var(--u));
    font-weight: 300;
    line-height: 1;
    letter-spacing: -0.045em;
  }

  .groups {
    position: absolute;
    top: calc(50% - 264 * var(--u));
    right: calc(44 * var(--u));
    bottom: calc(50% - 406 * var(--u));
    left: calc(560 * var(--u));
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  section h3 {
    margin: 0 0 calc(4 * var(--u)) calc(14 * var(--u));
    color: var(--soft);
    font-size: max(15px, calc(22 * var(--u)));
    font-weight: 400;
    line-height: 1.3;
  }

  ul {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    column-gap: calc(6 * var(--u));
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .rare {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);
    column-gap: calc(6 * var(--u));
    align-items: center;
  }

  .rare ul {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .title p {
    margin-left: calc(14 * var(--u));
    font-size: max(13px, calc(17 * var(--u)));
    line-height: 1.3;
    opacity: 0.8;
  }

  button {
    --power: calc(74 * var(--u));
    --half: calc(var(--power) / 2);

    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: calc(6 * var(--u));
    width: 100%;
    height: calc(112 * var(--u));
    border-radius: calc(28 * var(--u));
    font-size: max(14px, calc(19.5 * var(--u)));
    line-height: 1.2;
    white-space: nowrap;
    transition: background 0.25s ease;
  }

  button > :global(img) {
    transition: transform 0.35s var(--bounce);
  }

  button.drawn::after {
    position: absolute;
    top: calc(16 * var(--u));
    right: calc(50% - var(--half) - 16 * var(--u));
  }

  button[aria-pressed='true'] {
    background: var(--chip);
    font-weight: 600;
  }

  @media (hover: hover) {
    button:hover > :global(img) {
      transform: translateY(-4%) scale(1.05);
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .guide {
      display: flex;
      flex-direction: column;
      width: min(100vw, calc(520 * var(--u)));
      padding: env(safe-area-inset-top) calc(18 * var(--u))
        max(calc(env(safe-area-inset-bottom) + 2 * var(--u)), calc(14 * var(--u)));
    }

    .guide > :global(header:first-child) {
      margin: 0 calc(-18 * var(--u));
    }

    header,
    .shown,
    .groups {
      position: relative;
      inset: auto;
      width: auto;
    }

    header {
      align-items: baseline;
      padding: calc(2 * var(--u)) calc(2 * var(--u)) 0;
    }

    h2 {
      margin-left: -0.03em;
      font-size: calc(44 * var(--u));
      line-height: calc(50 * var(--u));
    }

    p {
      font-size: max(14px, calc(16.5 * var(--u)));
      line-height: 1.34;
    }

    header p {
      font-size: max(13px, calc(15 * var(--u)));
    }

    p.drawn::before,
    button.drawn::after {
      width: calc(7 * var(--u));
      height: calc(7 * var(--u));
    }

    p.drawn::before {
      margin-right: calc(7 * var(--u));
    }

    .shown {
      display: flex;
      align-items: center;
      gap: calc(16 * var(--u));
      margin-top: calc(10 * var(--u));
    }

    .demo {
      flex: none;
      width: calc(150 * var(--u));
      height: calc(150 * var(--u));
      border-radius: calc(24 * var(--u));
    }

    .about h3 {
      margin: 0 0 calc(6 * var(--u));
      font-size: calc(29 * var(--u));
      line-height: 1.1;
      letter-spacing: -0.04em;
    }

    .about p {
      min-height: calc(88 * var(--u));
    }

    .groups {
      flex: 1;
      justify-content: space-evenly;
      min-height: 0;
      margin: 0 calc(-6 * var(--u));
    }

    section h3 {
      margin: 0 0 calc(4 * var(--u)) calc(8 * var(--u));
      font-size: max(14px, calc(15.5 * var(--u)));
    }

    ul {
      gap: calc(2 * var(--u)) 0;
    }

    .title p {
      margin-left: calc(8 * var(--u));
      font-size: max(12px, calc(13 * var(--u)));
    }

    button {
      --power: calc(50 * var(--u));

      gap: calc(3 * var(--u));
      height: calc(79 * var(--u));
      border-radius: calc(20 * var(--u));
      font-size: max(12px, calc(13.5 * var(--u)));
    }

    button.drawn::after {
      top: calc(10 * var(--u));
      right: calc(50% - var(--half) - 6 * var(--u));
    }
  }

  :global([data-layout='tall']) {
    .demo {
      width: calc(200 * var(--u));
      height: calc(200 * var(--u));
    }

    button {
      --power: calc(60 * var(--u));

      height: calc(94 * var(--u));
      font-size: max(13px, calc(15 * var(--u)));
    }
  }

  :global([data-layout~='turned']) {
    .guide {
      width: min(100vw, calc(844 * var(--u)));
      padding: calc(4 * var(--u)) max(env(safe-area-inset-right), calc(24 * var(--u))) 0
        max(env(safe-area-inset-left), calc(24 * var(--u)));
    }

    .guide > :global(header:first-child) {
      height: calc(50 * var(--u));
      margin-right: calc(-10 * var(--u));
      padding: 0;
    }

    header {
      top: calc(4 * var(--u));
      right: calc(150 * var(--u));
      left: calc(max(env(safe-area-inset-left), 24 * var(--u)) + max(40px, 44 * var(--u)));
      align-items: center;
      height: calc(50 * var(--u));
    }

    h2 {
      font-size: calc(30 * var(--u));
    }

    p {
      font-size: max(12.5px, calc(14.5 * var(--u)));
    }

    p.drawn::before,
    button.drawn::after {
      width: calc(6 * var(--u));
      height: calc(6 * var(--u));
    }

    p.drawn::before {
      margin-right: calc(7 * var(--u));
    }

    .shown {
      top: calc(64 * var(--u));
      left: max(env(safe-area-inset-left), calc(24 * var(--u)));
      width: calc(204 * var(--u));
    }

    .demo {
      width: calc(200 * var(--u));
      height: calc(200 * var(--u));
      border-radius: calc(20 * var(--u));
    }

    .about h3 {
      margin: calc(14 * var(--u)) 0 calc(4 * var(--u));
      font-size: calc(24 * var(--u));
    }

    .groups {
      top: calc(58 * var(--u));
      right: max(env(safe-area-inset-right), calc(18 * var(--u)));
      bottom: calc(10 * var(--u));
      left: calc(max(env(safe-area-inset-left), 24 * var(--u)) + 220 * var(--u));
      display: grid;
      grid-template-columns: repeat(2, minmax(max-content, 1fr));
      column-gap: calc(16 * var(--u));
      align-content: space-evenly;
    }

    .rare {
      contain: inline-size;
      grid-column: 1 / -1;
    }

    .title p {
      margin-left: calc(8 * var(--u));
      font-size: max(12px, calc(12.5 * var(--u)));
    }

    section h3 {
      margin: 0 0 0 calc(8 * var(--u));
      font-size: max(12.5px, calc(13.5 * var(--u)));
    }

    ul {
      grid-template-columns: repeat(4, auto);
      column-gap: calc(6 * var(--u));
    }

    button {
      --power: calc(52 * var(--u));

      gap: calc(3 * var(--u));
      height: calc(88 * var(--u));
      border-radius: calc(14 * var(--u));
      font-size: max(11.5px, calc(13 * var(--u)));
    }

    button[aria-pressed='true'] {
      font-weight: inherit;
    }

    button.drawn::after {
      top: calc(6 * var(--u));
      right: calc(50% - var(--half) - 6 * var(--u));
    }
  }
</style>
