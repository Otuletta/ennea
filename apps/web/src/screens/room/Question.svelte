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
    <Pill main onclick={onyes}>{yes}</Pill>
    <Pill onclick={onno}>{no}</Pill>
  </div>
</div>

<style>
  .question {
    display: grid;
    gap: calc(24 * var(--u));
  }

  p {
    margin: 0;
    font-size: max(15px, calc(23 * var(--u)));
    line-height: 1.4;
    text-wrap: pretty;
  }

  .answers {
    display: flex;
    flex-wrap: wrap;
    gap: calc(10 * var(--u));
  }

  .answers > :global(button) {
    flex: 1 1 auto;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .question {
    gap: calc(18 * var(--u));
    padding: 0 calc(14 * var(--u));

    & p {
      font-size: max(15px, calc(17 * var(--u)));
    }
  }
</style>
