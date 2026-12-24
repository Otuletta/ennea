<script lang="ts">
  import { LONGEST_NAME } from '@sudoku/model';

  import FittedInput from '../../components/FittedInput.svelte';
  import Pill from '../../components/Pill.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Scene from '../../components/Scene.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { land, rise } from '../../components/transitions';
  import { router } from '../../navigation/router.svelte';
  import { text } from '../../text/es';

  let { title, onenter }: { title: string; onenter: (name: string) => void } = $props();

  const FORM = 'name-form';

  let name = $state('');

  const isValid = $derived(name.trim().length > 0);

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (isValid) onenter(name);
  }
</script>

<Scene>
  {#snippet panel()}{/snippet}

  {#snippet slab()}
    <form id={FORM} onsubmit={submit} in:rise|global={{ delay: 120 }}>
      <p>{title}</p>
      <label for="name">{text.askName}</label>
      <FittedInput
        id="name"
        width={588}
        largest={76}
        maxlength={LONGEST_NAME}
        autocomplete="nickname"
        bind:value={name}
      />
    </form>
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

<style>
  form {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
  }

  p {
    max-width: calc(520 * var(--u));
    margin: 0 0 calc(40 * var(--u));
    font-size: max(14px, calc(20 * var(--u)));
    line-height: 1.4;
    text-wrap: balance;
    color: var(--soft);
  }

  label {
    margin-bottom: calc(10 * var(--u));
    font-size: max(16px, calc(26 * var(--u)));
    font-weight: 500;
  }
</style>
