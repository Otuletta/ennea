<script lang="ts">
  import { untrack } from 'svelte';

  import { LONGEST_NAME } from '@sudoku/model';

  import { account } from '../../account/account.svelte';
  import Actions from '../../components/Actions.svelte';
  import Pill from '../../components/Pill.svelte';
  import { text } from '../../text/es';
  import Entrance from './Entrance.svelte';
  import Question from './Question.svelte';

  let { suggestion }: { suggestion: string } = $props();

  const FORM = 'name-form';

  let name = $state(untrack(() => suggestion));
  let isBusy = $state(false);
  let failed = $state(false);

  const isValid = $derived(name.trim().length > 0);

  async function choose() {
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

<Entrance hero={text.hello} writing>
  {#snippet status()}
    <div role={failed ? 'alert' : undefined}>{failed ? text.notOpened : text.whoSeesName}</div>
  {/snippet}

  <Question
    form={FORM}
    question={text.chooseName}
    maxlength={LONGEST_NAME}
    autocomplete="nickname"
    bind:value={name}
    onanswer={choose}
  />

  {#snippet deck()}
    <Actions>
      <Pill large main={isValid} disabled={!isValid || isBusy} type="submit" form={FORM}>
        {text.useName}
      </Pill>
    </Actions>
  {/snippet}
</Entrance>
