<script lang="ts">
  import ToolButton from '../../../components/ToolButton.svelte';
  import { SHORTCUTS } from '../../../play/keyboard';
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import { powersText as text } from '../../../text';

  interface Props {
    arsenal: Arsenal;
    disabled?: boolean;
    onuse: () => void;
  }

  let { arsenal, disabled = false, onuse }: Props = $props();

  const { held, hand } = $derived(arsenal);
  const boost = $derived(held && arsenal.describe(held));
  const charge = $derived(hand?.charge ?? 0);
  const needed = $derived(hand?.needed ?? 1);
  const label = $derived.by(() => {
    if (!boost) return `${text.power} ${text.chargeShort(charge, needed)}`;
    return held === 'counterattack' ? text.shortCounterattack : boost.name;
  });
</script>

<ToolButton
  icon={held ?? 'power'}
  isPictured={held !== null}
  {label}
  name={boost ? text.use(boost.name) : `${text.power}, ${text.charge(charge, needed)}`}
  title={boost?.detail ?? text.about}
  shortcut={SHORTCUTS.power}
  anchor="slot"
  charge={held ? 1 : charge / needed}
  {disabled}
  onclick={onuse}
/>
