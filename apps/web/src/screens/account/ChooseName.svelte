<script lang="ts">
  import { untrack } from 'svelte';

  import { LONGEST_NAME } from '@sudoku/model';

  import { account } from '../../account/account.svelte';
  import Field from '../../components/Field.svelte';
  import Pill from '../../components/Pill.svelte';
  import { text } from '../../text';
  import AccountFrame from './AccountFrame.svelte';

  let { suggestion }: { suggestion: string } = $props();

  let name = $state(untrack(() => suggestion));
  let isBusy = $state(false);
  let failed = $state(false);

  const isValid = $derived(name.trim().length > 0);

  async function choose(event: SubmitEvent) {
    event.preventDefault();
    if (!isValid || isBusy) return;
    isBusy = true;
    failed = false;
    try {
      await account.chooseName(name);
    } catch {
      failed = true;
    } finally {
      isBusy = false;
    }
  }
</script>

<AccountFrame
  title={text.hello}
  detail={failed ? text.notOpened : `${text.chooseName} ${text.whoSeesName}`}
  isAlert={failed}
>
  <form onsubmit={choose}>
    <Field
      aria-label={text.chooseName}
      placeholder={text.yourName}
      maxlength={LONGEST_NAME}
      autocomplete="nickname"
      focused
      required
      bind:value={name}
    />
    <Pill main disabled={!isValid || isBusy} type="submit">{text.useName}</Pill>
  </form>
</AccountFrame>

<style>
  form {
    display: contents;
  }
</style>
