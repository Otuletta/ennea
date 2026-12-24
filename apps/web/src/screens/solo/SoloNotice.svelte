<script lang="ts">
  import type { Snippet } from 'svelte';

  import Message from '../../components/Message.svelte';
  import type { SoloGame } from '../../solo/solo-game.svelte';
  import { text } from '../../text/es';
  import { explain } from '../../text/lessons';

  let { game, children }: { game: SoloGame; children?: Snippet } = $props();

  const wonWith = $derived(text.summary(game.view.mistakes, game.view.hints));
  const paid = $derived(text.earned(game.view.score, game.isRecord ? null : game.best));
  const advice = $derived(game.hint ? explain(game.hint) : null);
</script>

{#if advice}
  <Message title={advice.title} body={advice.body} {children} />
{:else if game.phase === 'solved'}
  <Message title={text.won} body="{wonWith} {paid}" delay={700} large />
{:else if game.phase === 'over'}
  <Message title={text.lost} body={text.outOfMistakes(game.view.mistakes)} delay={300} large />
{/if}
