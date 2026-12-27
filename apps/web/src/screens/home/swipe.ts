import type { Attachment } from 'svelte/attachments';

const STRIDE = 56;

export function swipe(
  onstep: (step: 1 | -1) => void,
  ondrag: (distance: number) => void,
): Attachment<HTMLElement> {
  return (surface) => {
    const listening = new AbortController();
    const { signal } = listening;
    let from: number | null = null;

    const release = () => {
      if (from !== null) ondrag(0);
      from = null;
    };
    surface.addEventListener('pointerup', release, { signal });
    surface.addEventListener('pointercancel', release, { signal });
    surface.addEventListener(
      'pointerdown',
      ({ pointerType, isPrimary, clientX }) => {
        from = pointerType !== 'mouse' && isPrimary ? clientX : null;
      },
      { signal },
    );
    surface.addEventListener(
      'pointermove',
      ({ clientX }) => {
        if (from === null) return;
        ondrag(clientX - from);
        if (Math.abs(clientX - from) < STRIDE) return;
        onstep(clientX < from ? 1 : -1);
        from = clientX;
      },
      { signal },
    );
    return () => listening.abort();
  };
}
