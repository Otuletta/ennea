class Viewport {
  height = $state(innerHeight);
  covered = $state(0);

  constructor() {
    const view = window.visualViewport;
    if (!view) return;
    const measure = () => {
      this.height = view.height;
      this.covered = Math.max(0, innerHeight - view.height - view.offsetTop);
    };
    view.addEventListener('resize', measure);
    view.addEventListener('scroll', measure);
  }
}

export const viewport = new Viewport();
