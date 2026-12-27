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
  <p class="thanks" role="status">{text.reportThanks}</p>
{:else}
  <form onsubmit={submit} style:margin-bottom="{viewport.covered}px">
    <fieldset>
      <legend>{text.reportWhyThem(person.name)}</legend>
      {#each REPORT_REASONS as option (option)}
        <label class={{ picked: option === reason }}>
          <span>{REPORTS[option]}</span>
          <input type="radio" name="reason" value={option} bind:group={reason} />
          <i></i>
        </label>
      {/each}
    </fieldset>
    <textarea
      bind:value={details}
      aria-label={text.reportDetails}
      placeholder={text.reportDetails}
      maxlength={LONGEST_REPORT}></textarea>
    {#if progress === 'failed'}
      <p class="failure" role="alert">{text.reportFailed(CONTACT)}</p>
    {/if}
    <Pill main disabled={!reason || progress === 'sending'}>{text.sendReport}</Pill>
  </form>
{/if}

<style>
  form {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: calc(24 * var(--u));
  }

  p {
    margin: 0;
    font-size: max(15px, calc(20 * var(--u)));
    line-height: 1.4;
  }

  .failure {
    color: var(--wrong);
  }

  fieldset {
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }

  legend {
    padding: 0 0 calc(10 * var(--u));
    color: var(--soft);
    font-size: max(15px, calc(21 * var(--u)));
    line-height: 1.3;
  }

  label {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: max(46px, calc(66 * var(--u)));
    border-bottom: 1px solid var(--rule);
    font-size: max(16px, calc(22 * var(--u)));
    cursor: pointer;
  }

  .picked {
    font-weight: 600;
  }

  i {
    display: grid;
    flex: none;
    place-items: center;
    width: max(22px, calc(26 * var(--u)));
    aspect-ratio: 1;
    border: 2px solid var(--rule);
    border-radius: 50%;
    transition: border-color 0.2s ease;
  }

  i::after {
    content: '';
    width: 58%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--fill);
    scale: 0;
    transition: scale 0.3s var(--bounce);
  }

  .picked i {
    border-color: var(--fill);
  }

  .picked i::after {
    scale: 1;
  }

  label:has(:focus-visible) i {
    outline: 2px solid var(--chosen);
    outline-offset: 3px;
  }

  input {
    position: absolute;
    opacity: 0;
  }

  textarea {
    box-sizing: border-box;
    flex: 0 1 calc(120 * var(--u));
    width: 100%;
    min-height: calc(76 * var(--u));
    margin-bottom: auto;
    padding: calc(18 * var(--u)) calc(22 * var(--u));
    border: 0;
    border-radius: calc(24 * var(--u));
    background: var(--chip);
    color: inherit;
    font: inherit;
    font-size: max(16px, calc(20 * var(--u)));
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
    box-shadow: inset 0 0 0 2px var(--accent);
  }

  form > :global(button) {
    width: 100%;
    height: max(52px, calc(76 * var(--u)));
    font-size: max(17px, calc(24 * var(--u)));
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    legend,
    p {
      font-size: max(15px, calc(17 * var(--u)));
    }

    label {
      height: max(46px, calc(56 * var(--u)));
      font-size: max(16px, calc(18.5 * var(--u)));
    }

    textarea {
      flex-basis: calc(110 * var(--u));
      border-radius: calc(22 * var(--u));
      font-size: max(16px, calc(17 * var(--u)));
    }

    form > :global(button) {
      height: calc(66 * var(--u));
      font-size: calc(22 * var(--u));
    }
  }

  :global([data-layout~='turned']) {
    form {
      display: grid;
      grid-template: 'reasons details' minmax(0, 1fr) 'reasons send' auto / 1.1fr 1fr;
      gap: calc(10 * var(--u)) calc(28 * var(--u));
    }

    fieldset {
      grid-area: reasons;
    }

    legend {
      padding-bottom: calc(2 * var(--u));
    }

    label {
      height: 44px;
    }

    textarea {
      grid-area: details;
      height: 100%;
    }

    form > :global(button) {
      grid-area: send;
      height: calc(54 * var(--u));
    }
  }
</style>
