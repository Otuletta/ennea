<script lang="ts">
  import { LONGEST_NAME } from '@sudoku/model';

  import Actions from '../../components/Actions.svelte';
  import FittedInput from '../../components/FittedInput.svelte';
  import Logo from '../../components/Logo.svelte';
  import Panel from '../../components/Panel.svelte';
  import Pill from '../../components/Pill.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Scene from '../../components/Scene.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { rise } from '../../components/transitions';
  import { layout } from '../../layout/layout.svelte';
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

{#snippet form()}
  <form id={FORM} onsubmit={submit} in:rise|global={{ delay: 120 }}>
    {#if !layout.isPhone}<p>{title}</p>{/if}
    <label for="name">{text.askName}</label>
    <FittedInput
      id="name"
      width={layout.isPhone ? 428 : 588}
      largest={layout.isPhone ? 52 : 76}
      maxlength={LONGEST_NAME}
      autocomplete="nickname"
      bind:value={name}
    />
  </form>
{/snippet}

{#snippet send()}
  <Actions>
    <Pill large main={isValid} disabled={!isValid} type="submit" form={FORM}>{text.enter}</Pill>
  </Actions>
{/snippet}

{#snippet writing()}
  <div class="writing">
    {@render form()}
    {@render send()}
  </div>
{/snippet}

<Scene
  strip={layout.isPhone ? writing : undefined}
  slab={layout.isPhone ? undefined : form}
  deck={layout.isPhone ? undefined : send}
>
  {#snippet mark()}{#if layout.isPhone}<Logo />{/if}{/snippet}

  {#snippet panel()}
    {#if layout.isPhone}<Panel hero={title} heroRole="heading" />{/if}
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

  :global([data-layout~='phone']) {
    form {
      position: static;
      align-items: stretch;
      margin: calc(24 * var(--u)) calc(15 * var(--u)) calc(24 * var(--u));
      border-bottom: 1px solid var(--rule);
      text-align: left;
    }

    label {
      margin: 0;
      font-size: max(15px, calc(21 * var(--u)));
      font-weight: 600;
    }
  }

  :global([data-layout~='turned']) .writing {
    position: absolute;
    top: calc(56 * var(--u));
    right: var(--right);
    width: calc(50vw - var(--right));
  }
</style>
