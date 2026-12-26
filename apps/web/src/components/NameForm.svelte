<script lang="ts">
  import { LONGEST_NAME } from '@sudoku/model';

  import Entrance from '../ropes/Entrance.svelte';
  import { text } from '../text';
  import Field from './Field.svelte';
  import Frame from './Frame.svelte';
  import Pill from './Pill.svelte';
  import Title from './Title.svelte';

  let { title, onenter }: { title: string; onenter: (name: string) => void } = $props();

  const FORM = 'name-form';

  let name = $state('');

  const isValid = $derived(name.trim().length > 0);

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (isValid) onenter(name);
  }
</script>

<Frame>
  {#snippet picture()}<Entrance />{/snippet}

  <Title title={text.askName} detail={title} small />

  {#snippet actions()}
    <form id={FORM} onsubmit={submit}>
      <Field
        aria-label={text.askName}
        placeholder={text.yourName}
        maxlength={LONGEST_NAME}
        autocomplete="nickname"
        focused
        bind:value={name}
      />
      <Pill main disabled={!isValid} type="submit">{text.enter}</Pill>
    </form>
  {/snippet}
</Frame>

<style>
  form {
    display: flex;
    gap: calc(12 * var(--u));
    width: calc(520 * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) form {
    flex-direction: column;
    gap: calc(10 * var(--u));
    width: 100%;
  }

  :global([data-layout~='turned']) form {
    width: calc(360 * var(--u));
  }
</style>
