<script lang="ts">
  import Pill from '../../components/Pill.svelte';

  interface Props {
    body: string;
    yes: string;
    no: string;
    onyes: () => void;
    onno: () => void;
  }

  let { body, yes, no, onyes, onno }: Props = $props();
</script>

<div class="question">
  <p>{body}</p>
  <div class="answers">
    <Pill onclick={onyes}>{yes}</Pill>
    <Pill main onclick={onno}>{no}</Pill>
  </div>
</div>

<style>
  .question {
    display: flex;
    flex: 1;
    flex-direction: column;
    justify-content: space-between;
    gap: calc(24 * var(--u));
  }

  p {
    margin: 0;
    color: var(--soft);
    font-size: max(15px, calc(21 * var(--u)));
    line-height: 1.4;
    text-wrap: pretty;
  }

  .answers {
    display: grid;
    gap: calc(10 * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) p {
    font-size: max(15px, calc(17 * var(--u)));
  }

  :global([data-layout~='turned']) .answers {
    display: flex;
    justify-content: flex-end;
  }
</style>
