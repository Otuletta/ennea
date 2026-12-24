<script lang="ts">
  import { tintOf } from '../friends/tint';

  interface Props {
    id: string;
    name: string;
    isOnline?: boolean;
  }

  let { id, name, isOnline = false }: Props = $props();
</script>

<span class={['avatar', { online: isOnline }]} style:--tint={tintOf(id)} aria-hidden="true">
  {[...name][0]?.toUpperCase()}
</span>

<style>
  .avatar {
    position: relative;
    display: grid;
    flex: none;
    place-items: center;
    width: var(--avatar);
    height: var(--avatar);
    border-radius: 50%;
    background: color-mix(in srgb, var(--tint) 22%, transparent);
    color: var(--tint);
    font-size: calc(var(--avatar) * 0.44);
    font-weight: 600;
    line-height: 1;
  }

  .online {
    background: var(--tint);
    color: var(--lens-ink);
  }
</style>
