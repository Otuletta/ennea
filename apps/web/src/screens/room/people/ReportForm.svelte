<script lang="ts">
  import {
    CONTACT,
    LONGEST_REPORT,
    REPORT_REASONS,
    type Player,
    type ReportReason,
  } from '@sudoku/model';

  import Pill from '../../../components/Pill.svelte';
  import { viewport } from '../../../layout/viewport.svelte';
  import type { People } from '../../../room/people.svelte';
  import { REPORTS, text } from '../../../text';

  let { people, person }: { people: People; person: Player } = $props();

  let reason = $state<ReportReason | null>(null);
  let details = $state('');

  const progress = $derived(people.reportOf(person.id));

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (reason) people.report(person.id, reason, details);
  }
</script>

{#if progress === 'sent'}
  <p role="status">{text.reportThanks}</p>
{:else}
  <form onsubmit={submit} style:margin-bottom="{viewport.covered}px">
    <fieldset>
      <legend>{text.reportWhy}</legend>
      {#each REPORT_REASONS as option (option)}
        <label class={{ picked: option === reason }}>
          <input type="radio" name="reason" value={option} bind:group={reason} />
          {REPORTS[option]}
        </label>
      {/each}
    </fieldset>
    <textarea
      bind:value={details}
      aria-label={text.reportDetails}
      placeholder={text.reportDetails}
      maxlength={LONGEST_REPORT}
      rows="2"></textarea>
    {#if progress === 'failed'}
      <p class="failure" role="alert">{text.reportFailed(CONTACT)}</p>
    {/if}
    <Pill main disabled={!reason || progress === 'sending'}>{text.sendReport}</Pill>
  </form>
{/if}

<style>
  form {
    display: grid;
    gap: calc(16 * var(--u));
  }

  p {
    margin: 0;
    font-size: max(15px, calc(22 * var(--u)));
    line-height: 1.4;
  }

  .failure {
    color: var(--wrong);
  }

  fieldset {
    display: grid;
    gap: calc(4 * var(--u));
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }

  legend {
    padding: 0 0 calc(8 * var(--u));
    font-size: max(14px, calc(21 * var(--u)));
    color: var(--soft);
  }

  label {
    display: flex;
    align-items: center;
    min-height: max(44px, calc(52 * var(--u)));
    padding: 0 calc(24 * var(--u));
    border-radius: 999px;
    background: var(--chip);
    font-size: max(15px, calc(21 * var(--u)));
    cursor: pointer;
    transition:
      background 0.2s ease,
      color 0.2s ease;
  }

  label:has(:focus-visible) {
    outline: 2px solid var(--chosen-rim);
    outline-offset: 2px;
  }

  .picked {
    background: var(--fill);
    color: var(--on);
  }

  input {
    position: absolute;
    opacity: 0;
  }

  textarea {
    box-sizing: border-box;
    width: 100%;
    padding: calc(16 * var(--u)) calc(24 * var(--u));
    border: 0;
    border-radius: calc(28 * var(--u));
    background: var(--chip);
    color: inherit;
    font: inherit;
    font-size: max(16px, calc(21 * var(--u)));
    line-height: 1.35;
    outline: none;
    resize: none;
    user-select: text;
    -webkit-user-select: text;
  }

  textarea::placeholder {
    color: var(--soft);
    opacity: 1;
  }

  textarea:focus {
    box-shadow: inset 0 0 0 2px var(--chosen-rim);
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) :is(form, p) {
    gap: calc(12 * var(--u));
    padding: 0 calc(10 * var(--u));
    font-size: max(15px, calc(17 * var(--u)));
  }

  :global([data-layout~='turned']) fieldset {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
</style>
