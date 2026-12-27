<script lang="ts">
  import { account } from '../../account/account.svelte';
  import NameStage from '../../components/NameStage.svelte';
  import { text } from '../../text';

  interface Props {
    suggestion: string;
    title?: string;
    onclose?: () => void;
  }

  let { suggestion, title = text.hello, onclose }: Props = $props();

  let isBusy = $state(false);
  let failed = $state(false);

  async function choose(name: string) {
    isBusy = true;
    failed = false;
    try {
      await account.chooseName(name);
      onclose?.();
    } catch {
      failed = true;
    } finally {
      isBusy = false;
    }
  }
</script>

<NameStage
  {title}
  detail={failed ? text.notOpened : text.whoSeesName}
  isAlert={failed}
  label={text.chooseName}
  action={text.useName}
  first={suggestion}
  {isBusy}
  exit={onclose && { icon: 'close', label: text.back, act: onclose }}
  onenter={choose}
/>
