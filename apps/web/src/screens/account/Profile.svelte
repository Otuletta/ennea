<script lang="ts">
  import type { Profile } from '@sudoku/model';

  import { account } from '../../account/account.svelte';
  import { fetchRecords } from '../../account/api';
  import Crowd from '../../components/Crowd.svelte';
  import Figures from '../../components/Figures.svelte';
  import Page from '../../components/Page.svelte';
  import Pill from '../../components/Pill.svelte';
  import Stage from '../../components/Stage.svelte';
  import YourNumber from '../../components/YourNumber.svelte';
  import { initialOf } from '../../components/glyphs';
  import { nameFigures, type Figure } from '../../components/lineup';
  import { today } from '../../daily/calendar';
  import { dailyRecord } from '../../daily/record.svelte';
  import { friends } from '../../friends/friends.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { tintOf } from '../../room/colors';
  import { OWN_COLOR } from '../../room/teams';
  import { numeral, text } from '../../text';

  let { profile, onrename }: { profile: Profile; onrename: () => void } = $props();

  const FALLS: Partial<Figure>[] = [{ tilt: -14 }, { lies: 1 }, { lies: -1 }, { tilt: 26 }];

  let isLeaving = $state(false);
  let isBusy = $state(false);
  let failed = $state(false);
  let solved = $state<number | null>(null);

  const letters = $derived(nameFigures(profile.name, tintOf(OWN_COLOR)));
  const fallen = $derived(
    letters.map((letter, index) => ({ ...letter, ...FALLS[index % FALLS.length] })),
  );
  const warning = $derived(
    layout.isStacked ? `${text.deletesEverything} ${text.cannotUndo}` : text.cannotUndo,
  );
  const rows = $derived(Math.min(4, Math.ceil(fallen.length / 2)));
  const stats = $derived([
    { name: text.solvedStat, value: solved },
    { name: text.streakStat, value: dailyRecord.streakOn(today()).length },
    { name: text.friends, value: friends.view && friends.accepted.length },
  ]);

  $effect(() => {
    fetchRecords().then(
      (records) => {
        solved = records.reduce((all, { mode, won }) => all + (mode === 'solo' ? won : 0), 0);
      },
      () => undefined,
    );
  });

  async function attempt(work: () => Promise<void>) {
    isBusy = true;
    failed = false;
    try {
      await work();
    } catch {
      failed = true;
      isBusy = false;
    }
  }
</script>

{#if isLeaving}
  <Page
    title={text.askDelete}
    detail={failed ? text.notOpened : warning}
    isAlert
    exit={{ icon: 'close', label: text.back, act: () => (isLeaving = false) }}
  >
    <Stage at={570}>
      <Crowd figures={fallen} wide={[1328, 330]} stacked={[336, 380 / rows]} {rows} gap={8} />
      {#snippet under()}{#if !layout.isStacked}<p>{text.deletesEverything}</p>{/if}{/snippet}
    </Stage>

    {#snippet actions()}
      <Pill icon="erase" disabled={isBusy} onclick={() => attempt(() => account.delete())}>
        {text.deleteForever}
      </Pill>
      <Pill main disabled={isBusy} onclick={() => (isLeaving = false)}>{text.keepAccount}</Pill>
    {/snippet}
  </Page>
{:else}
  <Page
    title={layout.isStacked ? profile.name : text.account}
    detail={failed ? text.notOpened : profile.email}
    isAlert={failed}
  >
    <Stage at={526}>
      {#if layout.isStacked}
        <Figures
          size={layout.isTall ? 480 : 380}
          figures={[{ glyph: initialOf(profile.name), color: tintOf(OWN_COLOR) }]}
        />
      {:else}
        <h2 aria-label={profile.name}>
          <Figures figures={letters} within={layout.isTurned ? [470, 130] : [790, 300]} gap={7} />
        </h2>
      {/if}
      <dl>
        {#each stats as { name, value } (name)}
          <div>
            <dt>{name}</dt>
            <dd>{value === null ? '–' : numeral(value)}</dd>
          </div>
        {/each}
      </dl>
    </Stage>
    <div class="number"><YourNumber /></div>

    {#snippet actions()}
      <Pill icon="erase" disabled={isBusy} onclick={() => (isLeaving = true)}>
        {text.deleteAccount}
      </Pill>
      <Pill icon="leave" disabled={isBusy} onclick={() => attempt(() => account.signOut())}>
        {text.signOut}
      </Pill>
      <Pill icon="notes" disabled={isBusy} onclick={onrename}>{text.changeName}</Pill>
    {/snippet}
  </Page>
{/if}

<style>
  h2,
  p {
    margin: 0;
  }

  dl {
    display: flex;
    gap: calc(52 * var(--u));
    margin: 0;
  }

  dl div {
    position: relative;
    text-align: center;
  }

  dt {
    position: absolute;
    top: calc(100% + 30 * var(--u));
    left: 50%;
    color: var(--soft);
    font-size: max(14px, calc(21 * var(--u)));
    line-height: 1.4;
    white-space: nowrap;
    translate: -50%;
  }

  div:last-child > dt {
    right: 0;
    left: auto;
    translate: none;
  }

  dd {
    min-width: calc(110 * var(--u));
    margin: 0;
    font-size: calc(112 * var(--u));
    font-weight: 300;
    line-height: 0.73;
    letter-spacing: -0.03em;
  }

  .number {
    position: absolute;
    top: calc(622 * var(--u));
    left: calc(56 * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    dl {
      align-self: stretch;
      justify-content: space-around;
      gap: 0;
      margin-top: calc(10 * var(--u));
    }

    dl div {
      display: flex;
      flex-direction: column-reverse;
      gap: calc(4 * var(--u));
    }

    dt {
      position: static;
      font-size: max(13.5px, calc(15.5 * var(--u)));
      translate: none;
    }

    div:last-child > dt {
      translate: none;
    }

    dd {
      min-width: 0;
      font-size: calc(36 * var(--u));
      line-height: 1;
      letter-spacing: -0.03em;
    }

    .number {
      position: static;
      margin-top: calc(18 * var(--u));
    }
  }

  :global([data-layout~='turned']) {
    dl {
      gap: calc(28 * var(--u));
    }

    dt {
      top: calc(100% + 9 * var(--u));
      font-size: max(12.5px, calc(13.5 * var(--u)));
    }

    dd {
      min-width: calc(54 * var(--u));
      font-size: calc(52 * var(--u));
    }

    .number {
      position: static;
      margin-top: calc(22 * var(--u));
    }
  }
</style>
