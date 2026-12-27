<script lang="ts">
  import type { Match } from '../../../room/match.svelte';
  import { text } from '../../../text';

  let { match, mine, theirs }: { match: Match; mine: string; theirs: string } = $props();
</script>

<div
  class="pull"
  role="meter"
  aria-label={text.rope}
  aria-valuemin={-100}
  aria-valuemax={100}
  aria-valuenow={Math.round(match.pull * 100)}
  aria-valuetext={text.lead(match.lead)}
  style:--mine={mine}
  style:--theirs={theirs}
  style:--reach="{(1 + match.pull) * 50}%"
>
  <i></i>
</div>

<style>
  .pull {
    position: relative;
    height: calc(12 * var(--u));
    border-radius: 99px;
    background: var(--theirs);
  }

  .pull::before,
  i {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: var(--reach);
    border-radius: 99px 0 0 99px;
    background: var(--mine);
    transition: width 0.6s var(--settle);
  }

  i {
    top: calc(-5 * var(--u));
    bottom: calc(-5 * var(--u));
    left: calc(50% - 1px);
    width: 2px;
    border-radius: 2px;
    background: var(--ink);
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .pull {
    height: calc(8 * var(--u));
  }
</style>
