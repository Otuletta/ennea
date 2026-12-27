<script lang="ts">
  import type { Snippet } from 'svelte';

  import { layout } from '../layout/layout.svelte';
  import { tintOf } from '../room/colors';
  import { OWN_COLOR } from '../room/teams';
  import Crowd from './Crowd.svelte';
  import Page from './Page.svelte';
  import Stage from './Stage.svelte';
  import type { Figure } from './lineup';

  interface Props {
    title: string;
    body: string;
    scene: 'lost' | 'offline';
    actions: Snippet;
  }

  let { title, body, scene, actions }: Props = $props();

  const FALLEN: Figure[] = [
    { glyph: '4', ink: 'navy', tilt: -8 },
    { glyph: '8', ink: 'navy', lies: 1 },
    { glyph: '2', look: 'dashed' },
    { glyph: '6', ink: 'blue', lies: -1 },
    { glyph: '1', look: 'dashed' },
    { glyph: '7', look: 'dashed' },
  ];
  const ALONE: Figure[] = ['1', '2', '3', '4'].map((glyph, index) =>
    index === 0 ? { glyph, color: tintOf(OWN_COLOR) } : { glyph, look: 'faint' },
  );

  const isCut = $derived(scene === 'offline' && !layout.isStacked);
</script>

<div class={{ cut: isCut }}>
  <Page {title} detail={body} isAlert {actions}>
    <Stage at={600}>
      <Crowd
        figures={isCut || scene === 'offline' ? ALONE : FALLEN}
        wide={[1328, scene === 'offline' ? 372 : 330]}
        stacked={[scene === 'offline' ? 300 : 340, 186]}
        rows={2}
      />
    </Stage>
  </Page>
</div>

<style>
  .cut {
    --line: linear-gradient(
      90deg,
      var(--rule) 0 19%,
      transparent 19% 23.4%,
      var(--rule) 23.4% 100%
    );
  }
</style>
