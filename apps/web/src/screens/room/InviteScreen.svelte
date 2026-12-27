<script lang="ts">
  import type { Person } from '@sudoku/model';

  import Crowd from '../../components/Crowd.svelte';
  import Figures from '../../components/Figures.svelte';
  import Icon from '../../components/Icon.svelte';
  import Page from '../../components/Page.svelte';
  import Pill from '../../components/Pill.svelte';
  import SharePill from '../../components/SharePill.svelte';
  import Stage from '../../components/Stage.svelte';
  import { initialOf } from '../../components/glyphs';
  import type { Figure } from '../../components/lineup';
  import { rise } from '../../components/transitions';
  import { colorOf } from '../../friends/color';
  import { friends } from '../../friends/friends.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { tintOf } from '../../room/colors';
  import { text } from '../../text';

  let { code, onclose }: { code: string; onclose: () => void } = $props();

  let sending = $state<string | null>(null);
  let hasFailed = $state(false);

  const digits = $derived(
    [...code].map((glyph, index): Figure => ({
      glyph,
      ink: index % 2 === 0 ? 'navy' : 'blue',
      gap: index === 2 ? (layout.isStacked ? 14 : 28) : undefined,
    })),
  );
  const isAlone = $derived(friends.accepted.length === 0);
  const size = $derived(layout.isStacked ? 54 : layout.isTurned ? 62 : 116);

  $effect(() => friends.lookClosely());

  async function invite({ id }: Person) {
    sending = id;
    hasFailed = false;
    try {
      await friends.act({ type: 'invite', person: id, room: code });
    } catch {
      hasFailed = true;
    } finally {
      sending = null;
    }
  }

  function figureOf({ id, name, isOnline }: Person): Figure {
    return {
      glyph: initialOf(name),
      color: tintOf(colorOf(id)),
      look: isOnline ? undefined : 'faint',
    };
  }
</script>

<svelte:window onkeydown={({ key }) => key === 'Escape' && onclose()} />

<Page
  title={text.inviteToRoom}
  detail={hasFailed ? text.notOpened : text.share}
  isAlert={hasFailed}
  exit={{ icon: 'close', label: text.close, act: onclose }}
>
  <div class={{ alone: isAlone }}>
    <Stage at={isAlone ? 590 : 448}>
      <Crowd
        figures={digits}
        wide={[1328, isAlone ? 330 : 230]}
        stacked={isAlone ? [330, 190] : [352, 90]}
        rows={isAlone ? 2 : 1}
        turned={[796, isAlone ? 170 : 92]}
        gap={3}
        label={code}
      />
    </Stage>
  </div>
  {#if !isAlone}
    <ul aria-label={text.inviteFriends} style:--crowd={Math.max(5, friends.accepted.length)}>
      {#each friends.accepted as person, index (person.id)}
        {const name = $derived(person.name || text.nameless)}
        <li in:rise|global={{ delay: Math.min(index, 8) * 45 }}>
          <span class="figure"><Figures {size} figures={[figureOf(person)]} /></span>
          <span class="who">
            <b>{name}</b>
            <small>{text.personStatus(person)}</small>
          </span>
          <span class="answer">
            {#if person.isHere}
              <span class="here"><Icon name="check" size={24} />{text.inRoom}</span>
            {:else if person.isInvited}
              <span>{text.inviteSent}</span>
            {:else if person.isOnline}
              <Pill
                slim
                disabled={sending !== null}
                aria-label={text.invitePerson(name)}
                onclick={() => invite(person)}
              >
                {text.invite}
              </Pill>
            {/if}
          </span>
        </li>
      {/each}
    </ul>
  {/if}

  {#snippet actions()}
    <SharePill main={false} icon="copy" copyLabel={text.copyCode} copied={() => code} />
    <SharePill
      copyLabel={text.copyLink}
      copied={() => location.href}
      shareLabel={text.shareLink}
      shared={() => ({ title: text.invited(code), url: location.href })}
    />
  {/snippet}
</Page>

<style>
  ul {
    position: absolute;
    top: calc(498 * var(--u));
    right: 0;
    left: 0;
    display: flex;
    gap: calc(40 * var(--u));
    justify-content: space-between;
    margin: 0;
    padding: 0 calc(56 * var(--u));
    overflow-x: auto;
    list-style: none;
    scrollbar-width: none;
  }

  li {
    display: grid;
    flex: none;
    grid-template: 'figure who' auto 'answer answer' auto / auto minmax(0, 1fr);
    gap: calc(22 * var(--u)) calc(18 * var(--u));
    align-items: center;
    max-width: calc(320 * var(--u));
  }

  .figure {
    display: flex;
    grid-area: figure;
    align-items: flex-end;
    justify-content: center;
  }

  .who {
    grid-area: who;
    min-width: 0;
  }

  b,
  small {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  b {
    font-size: max(17px, calc(27 * var(--u)));
    font-weight: 600;
    line-height: 1.25;
  }

  small {
    color: var(--soft);
    font-size: max(13px, calc(18 * var(--u)));
    line-height: 1.35;
  }

  .answer {
    display: flex;
    grid-area: answer;
    align-items: center;
    height: max(44px, calc(54 * var(--u)));
    color: var(--soft);
    font-size: max(15px, calc(20 * var(--u)));
    white-space: nowrap;
  }

  .here {
    display: flex;
    align-items: center;
    gap: calc(10 * var(--u));
    color: var(--streak);
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    div {
      display: flex;
      flex: none;
      margin-top: calc(14 * var(--u));
    }

    .alone {
      flex: 1;
    }

    ul {
      position: static;
      flex: 1;
      flex-direction: column;
      gap: 0;
      justify-content: flex-start;
      min-height: 0;
      margin-top: calc(12 * var(--u));
      padding: 0;
      overflow: hidden auto;
    }

    li {
      display: flex;
      flex: 1 0 max(62px, calc(72 * var(--u)));
      gap: calc(14 * var(--u));
      max-width: none;
      max-height: calc(92 * var(--u));
    }

    li:not(:last-child) {
      border-bottom: 1px solid var(--rule);
    }

    .figure {
      flex: none;
      width: calc(54 * var(--u));
    }

    .who {
      flex: 1;
    }

    b {
      font-size: max(16px, calc(19 * var(--u)));
      font-weight: 500;
    }

    small {
      font-size: max(13px, calc(14.5 * var(--u)));
    }

    .answer {
      flex: none;
      height: auto;
      font-size: max(14px, calc(16 * var(--u)));
    }
  }

  :global([data-layout~='turned']) {
    div {
      display: flex;
      flex: 1;
      min-height: 0;
    }

    ul {
      position: static;
      flex: none;
      gap: calc(18 * var(--u));
      padding: calc(6 * var(--u)) 0 0;
    }

    li {
      display: flex;
      gap: calc(8 * var(--u));
      max-width: calc(260 * var(--u));
    }

    b {
      font-size: max(14px, calc(16 * var(--u)));
    }

    small {
      font-size: max(12px, calc(12.5 * var(--u)));
    }

    .answer {
      height: 44px;
      margin-left: calc(6 * var(--u));
      font-size: max(13px, calc(13.5 * var(--u)));
    }
  }
</style>
