<script lang="ts">
  import Pill from '../../components/Pill.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Scene from '../../components/Scene.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { land, rise } from '../../components/transitions';
  import { router } from '../../navigation/router.svelte';
  import { LONGEST_NAME } from '../../room/identity.svelte';
  import { text } from '../../text/es';

  let { code, onenter }: { code: string; onenter: (name: string) => void } = $props();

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
      <p>{text.invited(code)}</p>
      <label for="name">{text.askName}</label>
      <input
        id="name"
        maxlength={LONGEST_NAME}
        autocomplete="nickname"
        spellcheck="false"
        bind:value={name}
        {@attach (field) => field.focus()}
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
  }

  p {
    margin: 0 0 calc(40 * var(--u));
    font-size: max(14px, calc(20 * var(--u)));
    color: var(--soft);
  }

  label {
    font-size: max(16px, calc(26 * var(--u)));
    font-weight: 500;
  }

  input {
    width: 86%;
    margin-top: calc(10 * var(--u));
    font-size: calc(76 * var(--u));
    font-weight: 250;
    letter-spacing: -0.02em;
    line-height: 1.4;
    text-align: center;
    caret-color: var(--ink);
    outline: none;
  }
</style>
