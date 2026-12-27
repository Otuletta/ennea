<script lang="ts">
  import type { ChallengeView } from '@sudoku/model';

  import type { Challenge } from '../../challenge/challenge.svelte';
  import Figures from '../../components/Figures.svelte';
  import Page from '../../components/Page.svelte';
  import PersonRow from '../../components/PersonRow.svelte';
  import Pill from '../../components/Pill.svelte';
  import type { Figure } from '../../components/lineup';
  import { rise } from '../../components/transitions';
  import { layout } from '../../layout/layout.svelte';
  import { tintOf } from '../../room/colors';
  import { OWN_COLOR } from '../../room/teams';
  import { challengeText, text, timeOf } from '../../text';
  import ShareChallenge from './ShareChallenge.svelte';

  interface Props {
    challenge: Challenge;
    view: ChallengeView;
    onaccept: () => void;
    onback: () => void;
    onreview?: () => void;
  }

  let { challenge, view, onaccept, onback, onreview }: Props = $props();

  const others = $derived(view.runs.filter(({ isYours }) => !isYours));
  const rivals = $derived(others.filter(({ isWon }) => isWon));
  const place = $derived(challenge.own ? view.runs.indexOf(challenge.own) + 1 : 0);
  const heading = $derived.by(() => {
    const { own } = challenge;
    if (!own) {
      return {
        title: challengeText.against(view.host),
        detail: challenge.isOver ? challengeText.unsent : challengeText.onlyOnce,
      };
    }
    if (!own.isWon) {
      return { title: text.lost, detail: challengeText.runDetail(own, view.race.pace.length) };
    }
    const [best] = rivals;
    if (!best) return { title: challengeText.place(place), detail: challengeText.alone };
    const margin = Math.abs(best.elapsed - own.elapsed);
    return {
      title: challengeText.place(place),
      detail:
        place === 1
          ? challengeText.before(margin, best.name)
          : challengeText.behind(margin, best.name),
    };
  });
  const figure = $derived.by((): Figure => {
    const color = tintOf(OWN_COLOR);
    if (!place) return { glyph: '1', look: 'dashed' };
    return { glyph: String(place), color, lies: challenge.own!.isWon ? undefined : 1 };
  });
  const within = $derived.by((): [number, number] => {
    if (layout.isTurned) return [180, 200];
    return layout.isStacked ? [150, 120] : [440, 600];
  });
</script>

<Page {...heading}>
  <div class="place"><Figures figures={[figure]} {within} /></div>
  <ol aria-label={challengeText.standings}>
    {#each view.runs as run, index (index)}
      <li
        aria-current={run.isYours ? 'true' : undefined}
        in:rise|global={{ delay: Math.min(index, 8) * 45 }}
      >
        <PersonRow
          glyph={String(index + 1)}
          color={run.isYours ? OWN_COLOR : others.indexOf(run) + 1}
          name={run.isYours ? text.you : run.name}
          detail={challengeText.runDetail(run, view.race.pace.length)}
          strong={run.isYours}
        >
          <span>{run.isWon ? timeOf(run.elapsed) : '–'}</span>
        </PersonRow>
      </li>
    {/each}
  </ol>

  {#snippet actions()}
    {#if challenge.isOver}
      {#if onreview}<Pill icon="replay" onclick={onreview}>{text.review}</Pill>{/if}
      <ShareChallenge {challenge} race={view.race} />
    {:else}
      <span class="lead"></span>
      <Pill icon="back" onclick={onback}>{text.back}</Pill>
      <Pill main icon="playing" onclick={onaccept}>
        {challenge.game ? text.continueGame : challengeText.accept}
      </Pill>
    {/if}
  {/snippet}
</Page>

<style>
  .place {
    position: absolute;
    top: calc(200 * var(--u));
    left: calc(44 * var(--u));
    display: flex;
    align-items: flex-end;
    justify-content: center;
    width: calc(470 * var(--u));
    height: calc(600 * var(--u));
  }

  ol {
    --row: calc(104 * var(--u));

    position: absolute;
    top: calc(178 * var(--u));
    right: calc(56 * var(--u));
    left: calc(600 * var(--u));
    max-height: calc(540 * var(--u));
    margin: 0;
    padding: 0;
    overflow-y: auto;
    list-style: none;
    scrollbar-width: none;
  }

  ol :global(.person) {
    --figure-height: calc(62 * var(--u));

    font-size: max(17px, calc(29 * var(--u)));
  }

  ol :global(small) {
    font-size: max(13px, 0.66em);
  }

  li:not(:last-child) {
    border-bottom: calc(1.5 * var(--u)) solid var(--rule);
  }

  span {
    color: var(--ink);
    font-size: calc(48 * var(--u));
    font-weight: 300;
    letter-spacing: -0.03em;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .place {
      position: static;
      flex: none;
      width: auto;
      height: auto;
      margin: calc(12 * var(--u)) 0;
    }

    ol {
      --row: calc(78 * var(--u));

      position: static;
      flex: 1;
      min-height: 0;
      max-height: none;
    }

    ol :global(.person) {
      --figure-height: calc(38 * var(--u));

      font-size: max(17px, calc(20 * var(--u)));
    }

    span {
      font-size: calc(25 * var(--u));
    }
  }

  :global([data-layout~='turned']) {
    .place {
      top: 0;
      bottom: 0;
      left: 0;
      width: calc(220 * var(--u));
      height: auto;
    }

    ol {
      position: static;
      flex: 1;
      min-height: 0;
      max-height: none;
      margin-left: calc(260 * var(--u));
    }

    ol :global(.person) {
      --figure-height: calc(32 * var(--u));

      font-size: max(15px, calc(17 * var(--u)));
    }

    span {
      font-size: calc(23 * var(--u));
    }
  }
</style>
