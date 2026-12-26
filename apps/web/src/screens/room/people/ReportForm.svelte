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
  import { REPORTS, text } from '../../../text/es';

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
    gap: calc(10 * var(--u));
    padding: 0 calc(4 * var(--u)) calc(4 * var(--u));
  }

  fieldset {
    display: flex;
    flex-wrap: wrap;
    gap: calc(8 * var(--u));
    margin: 0;
    padding: 0;
    border: 0;
  }

  legend {
    margin: 0 calc(10 * var(--u)) calc(8 * var(--u));
    padding: 0;
    font-size: max(13px, calc(17 * var(--u)));
    line-height: 1.4;
    color: var(--soft);
  }

  label {
    display: grid;
    place-items: center;
    min-height: max(40px, calc(44 * var(--u)));
    padding: 0 calc(16 * var(--u));
    border-radius: calc(30 * var(--u));
    background: var(--chip);
    font-size: max(14px, calc(17 * var(--u)));
    font-weight: 550;
    cursor: pointer;
    transition:
      background 0.2s ease,
      color 0.2s ease;
  }

  .picked {
    background: var(--lens);
    color: var(--lens-ink);
  }

  label:has(:focus-visible) {
    outline: 2px solid var(--focus-rim);
    outline-offset: 2px;
  }

  input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }

  textarea {
    padding: calc(12 * var(--u)) calc(16 * var(--u));
    border: 0;
    border-radius: calc(24 * var(--u));
    background: var(--chip);
    color: inherit;
    font: inherit;
    font-size: max(16px, calc(18 * var(--u)));
    line-height: 1.35;
    outline: none;
    resize: none;
    user-select: text;
    -webkit-user-select: text;
  }

  textarea:focus {
    box-shadow: inset 0 0 0 1px var(--rule);
  }

  textarea::placeholder {
    color: var(--soft);
    opacity: 1;
  }

  p {
    margin: calc(4 * var(--u)) calc(14 * var(--u)) calc(12 * var(--u));
    font-size: max(14px, calc(18 * var(--u)));
    line-height: 1.4;
    color: var(--soft);
    text-wrap: pretty;
  }

  .failure {
    margin-block: 0;
    color: var(--wrong);
    user-select: text;
    -webkit-user-select: text;
  }

  :global([data-layout~='phone']) {
    form {
      gap: calc(14 * var(--u));
      padding: 0 calc(14 * var(--u));
      transition: margin-bottom 0.2s ease;
    }

    label,
    legend {
      font-size: max(14px, calc(20 * var(--u)));
    }

    p {
      margin-inline: calc(22 * var(--u));
      font-size: max(15px, calc(21 * var(--u)));
    }

    .failure {
      margin-inline: calc(10 * var(--u));
    }
  }
</style>
