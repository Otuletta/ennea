<script lang="ts">
  import Figures from '../../components/Figures.svelte';
  import { layout } from '../../layout/layout.svelte';
  import WeekRow from './WeekRow.svelte';

  interface Props {
    value: number;
    caption?: string;
    day?: number;
  }

  let { value, caption, day }: Props = $props();

  const within = $derived.by((): [number, number] => {
    if (layout.isTurned) return [420, 104];
    if (layout.isTall) return [400, 240];
    return layout.isStacked ? [326, caption ? 168 : 176] : [760, 284];
  });
</script>

<div class="stage">
  <Figures figures={[{ glyph: String(value), ink: 'sand' }]} {within} label={String(value)} />
  {#if caption}<p>{caption}</p>{/if}
  {#if day !== undefined}<div class="week"><WeekRow {day} /></div>{/if}
</div>

<style>
  .stage {
    position: absolute;
    top: calc(120 * var(--u));
    right: calc(56 * var(--u));
    bottom: calc(190 * var(--u));
    left: calc(520 * var(--u));
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  p {
    margin: calc(26 * var(--u)) 0 0;
    color: var(--soft);
    font-size: max(16px, calc(30 * var(--u)));
    line-height: 1.2;
  }

  .week {
    align-self: stretch;
    margin-top: calc(64 * var(--u));
  }

  p + .week {
    margin-top: calc(44 * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    .stage {
      position: static;
      flex: 1;
      min-height: 0;
    }

    p {
      margin-top: calc(14 * var(--u));
      font-size: max(15px, calc(19 * var(--u)));
    }

    .week {
      margin-top: calc(44 * var(--u));
    }

    p + .week {
      margin-top: calc(34 * var(--u));
    }
  }

  :global([data-layout~='turned']) {
    .week {
      align-self: center;
      margin-top: calc(18 * var(--u));
    }

    p {
      margin-top: calc(6 * var(--u));
      font-size: max(13px, calc(15 * var(--u)));
    }

    p + .week {
      margin-top: calc(10 * var(--u));
    }
  }
</style>
