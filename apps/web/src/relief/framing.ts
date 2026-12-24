import type { LayoutName } from '../layout/layout.svelte';

export interface Framing {
  yaw: number;
  pitch: number;
  zoom: number;
  shift: [x: number, y: number];
}

const WIDE_ASPECT = 1.6;
const PHONE_ASPECT = 0.462;

export function framingOf(layout: LayoutName, aspect: number): Framing {
  if (layout === 'phone upright') {
    const drop = -0.06 - 0.9 * (aspect - PHONE_ASPECT);
    return { yaw: -0.5, pitch: 0.86, zoom: 0.8 * (aspect / PHONE_ASPECT), shift: [0.01, drop] };
  }
  if (layout === 'tall') {
    return { yaw: -0.5, pitch: 0.82, zoom: 0.62 * (aspect / PHONE_ASPECT), shift: [0.01, -0.16] };
  }
  const zoom = 1.36 * Math.max(1, aspect / WIDE_ASPECT);
  return { yaw: -0.46, pitch: 0.74, zoom, shift: [0.02, -0.5] };
}
