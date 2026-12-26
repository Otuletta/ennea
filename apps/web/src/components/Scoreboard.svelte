<script lang="ts" module>
  export interface ScoreboardRow {
    id: string | number;
    color: number;
    name: string;
    detail?: string;
    score: string;
    share?: number;
    isYours: boolean;
  }
</script>

<script lang="ts">
  import PersonRow from './PersonRow.svelte';
  import Side from './Side.svelte';
  import { rise } from './transitions';

  let { rows, label }: { rows: ScoreboardRow[]; label: string } = $props();
</script>

<Side>
  <ol aria-label={label}>
    {#each rows as { id, color, name, detail, score, share, isYours }, index (id)}
      <li
        aria-current={isYours ? 'true' : undefined}
        in:rise|global={{ delay: Math.min(index, 8) * 35 }}
      >
        <PersonRow {color} {name} {detail} {share} strong={isYours}>{score}</PersonRow>
      </li>
    {/each}
  </ol>
</Side>

<style>
  ol {
    margin: 0;
    padding: 0;
    list-style: none;
  }
</style>
