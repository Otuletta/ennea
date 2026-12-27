<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import { Sharing } from '../../components/sharing.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { COPY_LABELS, text } from '../../text';

  let { code }: { code: string } = $props();

  const digits = new Sharing();
  const link = new Sharing();

  const codeLabel = $derived(digits.state === 'idle' ? text.copyCode : COPY_LABELS[digits.state]);
  const linkLabel = $derived(link.state === 'idle' ? text.copyLink : COPY_LABELS[link.state]);
</script>

<div class="code">
  {#if layout.name === 'wide'}<p>{text.room}</p>{/if}
  <h1 aria-label={text.invited(code)}>{code.slice(0, 3)}<span></span>{code.slice(3)}</h1>
  <div class="ways">
    <button class="link" aria-label={linkLabel} onclick={() => link.copy(location.href)}>
      <Icon name={link.state === 'done' ? 'check' : 'link'} size={28} />
      {#if layout.name === 'wide'}<span aria-live="polite">{linkLabel}</span>{/if}
    </button>
    <button aria-label={codeLabel} data-tip={codeLabel} onclick={() => digits.copy(code)}>
      <Icon name={digits.state === 'done' ? 'check' : 'copy'} size={28} />
    </button>
  </div>
</div>

<style>
  p,
  h1 {
    margin: 0;
  }

  p {
    color: var(--soft);
    font-size: max(16px, calc(28 * var(--u)));
    line-height: 1.2;
  }

  h1 {
    margin-top: calc(8 * var(--u));
    color: var(--figure);
    font-family: var(--figures);
    font-size: calc(96 * var(--u));
    font-weight: 400;
    line-height: 1;
    white-space: nowrap;
  }

  h1 span {
    display: inline-block;
    width: 0.2em;
  }

  .ways {
    display: flex;
    gap: calc(10 * var(--u));
    margin-top: calc(26 * var(--u));
  }

  button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: calc(12 * var(--u));
    width: max(46px, calc(60 * var(--u)));
    height: max(46px, calc(60 * var(--u)));
    border-radius: 999px;
    background: var(--chip);
    font-size: max(15px, calc(22 * var(--u)));
    white-space: nowrap;
    transition: background 0.2s ease;
  }

  .link {
    width: auto;
    padding: 0 calc(28 * var(--u)) 0 calc(22 * var(--u));
  }

  @media (hover: hover) {
    button:hover {
      background: var(--chip-lit);
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    .code {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    h1 {
      margin: 0;
      font-size: calc(52 * var(--u));
    }

    .ways {
      gap: calc(8 * var(--u));
      margin: 0;
    }

    button,
    .link {
      width: max(46px, calc(50 * var(--u)));
      height: max(46px, calc(50 * var(--u)));
      padding: 0;
    }
  }

  :global([data-layout~='turned']) h1 {
    font-size: calc(46 * var(--u));
  }
</style>
