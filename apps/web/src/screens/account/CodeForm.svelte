<script lang="ts">
  import { CODE_LENGTH } from '@sudoku/model';

  import CodeField from '../../components/CodeField.svelte';
  import CodeSlots from '../../components/CodeSlots.svelte';
  import { rise } from '../../components/transitions';
  import { text } from '../../text/es';

  let { failed, onanswer }: { failed: boolean; onanswer: (code: string) => void } = $props();

  let code = $state('');
  let field: CodeField;

  $effect(() => {
    if (failed) code = '';
  });

  $effect(() => field.focus());
</script>

<div class="code" in:rise|global={{ delay: 120 }}>
  <p>{text.askCode}</p>
  <CodeSlots {code} round />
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
    font-size: calc(46 * var(--u));
  }

  p {
    margin: 0 0 calc(26 * var(--u));
    font-size: max(16px, calc(26 * var(--u)));
    font-weight: 500;
  }

  :global([data-layout~='phone']) {
    .code {
      font-size: calc(35 * var(--u));
    }

    p {
      margin-bottom: calc(16 * var(--u));
      font-size: max(15px, calc(21 * var(--u)));
      font-weight: 600;
    }
  }
</style>
