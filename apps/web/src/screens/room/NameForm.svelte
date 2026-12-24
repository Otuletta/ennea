<script lang="ts">
  import { LONGEST_NAME } from '@sudoku/model';

  import Pill from '../../components/Pill.svelte';
  import Question from '../../components/Question.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Scene from '../../components/Scene.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { land } from '../../components/transitions';
  import { router } from '../../navigation/router.svelte';
  import { text } from '../../text/es';

  let { title, onenter }: { title: string; onenter: (name: string) => void } = $props();

  const FORM = 'name-form';

  let name = $state('');

  const isValid = $derived(name.trim().length > 0);
</script>

<Scene>
  {#snippet panel()}{/snippet}

  {#snippet slab()}
    <Question
      form={FORM}
      {title}
      label={text.askName}
      maxlength={LONGEST_NAME}
      autocomplete="nickname"
      bind:value={name}
      onanswer={() => isValid && onenter(name)}
    />
  {/snippet}

  {#snippet deck()}
    <div in:land>
      <Pill large main={isValid} disabled={!isValid} type="submit" form={FORM}>{text.enter}</Pill>
    </div>
  {/snippet}

  {#snippet corner()}
    <RoundButton icon="home" label={text.home} onclick={() => router.go({ screen: 'home' })} />
    <ThemeButton />
  {/snippet}
</Scene>
