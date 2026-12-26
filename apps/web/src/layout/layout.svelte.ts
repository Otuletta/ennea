export type LayoutName = 'wide' | 'tall' | 'phone upright' | 'phone turned';

const turnedPhone = matchMedia('(max-height: 500px) and (min-aspect-ratio: 3/2)');
const uprightPhone = matchMedia('(max-width: 600px) and (max-aspect-ratio: 11/10)');
const tallWindow = matchMedia('(max-aspect-ratio: 11/10)');

function currentLayout(): LayoutName {
  if (turnedPhone.matches) return 'phone turned';
  if (uprightPhone.matches) return 'phone upright';
  return tallWindow.matches ? 'tall' : 'wide';
}

class Layout {
  name = $state(currentLayout());
  readonly isPhone = $derived(this.name.startsWith('phone'));
  readonly isUpright = $derived(this.name === 'phone upright');
  readonly isTall = $derived(this.name === 'tall');
  readonly isTurned = $derived(this.name === 'phone turned');
  readonly isStacked = $derived(this.isUpright || this.isTall);

  constructor() {
    for (const query of [turnedPhone, uprightPhone, tallWindow]) {
      query.addEventListener('change', () => (this.name = currentLayout()));
    }
  }
}

export const layout = new Layout();
