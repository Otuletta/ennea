<script lang="ts">
  export interface Fact {
    value: string;
    name: string;
    isRecord?: boolean;
  }

  let { facts, class: extra }: { facts: readonly Fact[]; class?: string } = $props();
</script>

<dl class={extra}>
  {#each facts as { value, name, isRecord } (name)}
    <div>
      <dt>{name}</dt>
      <dd class={{ record: isRecord }}>{value}</dd>
    </div>
  {/each}
</dl>

<style>
  dl {
    display: flex;
    gap: calc(52 * var(--u));
    align-items: center;
    margin: 0;
    font-variant-numeric: tabular-nums;
  }

  div {
    display: flex;
    flex-direction: column-reverse;
  }

  dt {
    margin-top: calc(3 * var(--u));
    color: var(--soft);
    font-size: max(13px, calc(18 * var(--u)));
    line-height: 1.3;
  }

  dd {
    margin: 0;
    font-size: max(20px, calc(34 * var(--u)));
    line-height: 1.1;
    letter-spacing: -0.02em;
  }

  .record {
    color: var(--streak);
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) dl {
    flex: none;
    gap: calc(10 * var(--u));
    justify-content: space-between;
    padding: 0 calc(4 * var(--u));

    & dt {
      margin: 0;
      font-size: max(13px, calc(15 * var(--u)));
    }

    & dd {
      font-size: calc(25 * var(--u));
      line-height: 1.2;
    }
  }

  :global([data-layout~='turned']) dl {
    gap: calc(28 * var(--u));

    & dt {
      margin: 0;
      font-size: max(12px, calc(13 * var(--u)));
    }

    & dd {
      font-size: calc(20 * var(--u));
    }
  }
</style>
