<script lang="ts">
  import type { Technique } from '@sudoku/model';

  import { courseText } from '../../text/course';

  let { lesson }: { lesson: Technique } = $props();
</script>

<section aria-live="polite">
  <p>{courseText.stage(lesson)}</p>
  <h2>{courseText.name(lesson)}</h2>
  <p>{courseText.summary(lesson)}</p>
</section>

<style>
  section {
    display: flex;
    flex-direction: column;
    gap: calc(8 * var(--u));
    justify-self: end;
    max-width: calc(270 * var(--u));
    text-align: right;
    text-wrap: balance;
  }

  h2 {
    margin: 0;
    font-size: max(18px, calc(28 * var(--u)));
    font-weight: 500;
    line-height: 1.2;
  }

  p {
    margin: 0;
    font-size: max(13px, calc(18 * var(--u)));
    line-height: 1.4;
    color: var(--soft);
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) section {
    width: 100%;
    max-width: none;
    text-align: left;
  }

  :global([data-layout~='upright']) section {
    gap: calc(4 * var(--u));
    min-height: calc(112 * var(--u));
    margin-top: calc(16 * var(--u));
    padding: 0 calc(15 * var(--u));
  }
</style>
