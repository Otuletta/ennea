<script lang="ts">
  import { CODE_LENGTH } from '@sudoku/model';

  import CodeField from '../../components/CodeField.svelte';
  import CodeSlots from '../../components/CodeSlots.svelte';
  import { text } from '../../text';

  let { failed, onanswer }: { failed: boolean; onanswer: (code: string) => void } = $props();

  let code = $state('');
  let field: CodeField;

  $effect(() => {
    if (failed) code = '';
  });

  $effect(() => field.focus());
</script>

<div class="code">
  <div class="slots"><CodeSlots {code} /></div>
  <CodeField
    bind:this={field}
    bind:code
    aria-label={text.emailCode}
    autocomplete="one-time-code"
    length={CODE_LENGTH}
    oncomplete={() => onanswer(code)}
  />
</div>

<style>
  .code {
    position: relative;
    display: grid;
    justify-items: center;
    padding: calc(6 * var(--u)) 0 calc(14 * var(--u));
  }

  .slots {
    zoom: 0.48;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .slots {
    zoom: 1;
  }
</style>
