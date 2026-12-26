import type { Attachment } from 'svelte/attachments';

export class Edges {
  isLong = $state(false);
  hasAbove = $state(false);
  hasBelow = $state(false);

  readonly follow: Attachment<HTMLElement> = (frame) => {
    const content = frame.firstElementChild as HTMLElement;
    const look = () => {
      this.isLong = content.offsetHeight > frame.clientHeight;
      this.hasAbove = this.isLong && frame.scrollTop > 1;
      this.hasBelow = this.isLong && frame.scrollTop + frame.clientHeight < frame.scrollHeight - 1;
    };
    const observer = new ResizeObserver(look);
    observer.observe(frame);
    observer.observe(content);
    frame.addEventListener('scroll', look, { passive: true });
    return () => {
      observer.disconnect();
      frame.removeEventListener('scroll', look);
    };
  };
}
