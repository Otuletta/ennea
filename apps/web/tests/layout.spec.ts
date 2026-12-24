import { beforeSkyscraper } from './puzzles';
import { expect, test } from './support';

const SIZES = [
  [1024, 640],
  [1024, 768],
  [1280, 720],
  [1366, 768],
  [1440, 900],
  [1536, 864],
  [1920, 1080],
  [2560, 1080],
  [2560, 1440],
  [3440, 1440],
  [3840, 2160],
  [720, 900],
  [960, 1080],
] as const;

for (const [width, height] of SIZES) {
  test(`everything fits at ${width}×${height}`, async ({ table, page }) => {
    await page.setViewportSize({ width, height });
    await table.open(beforeSkyscraper());
    await table.askUntil('Rascacielos');
    await page.waitForTimeout(500);

    const problems = await page.evaluate(() => {
      const boxes = [
        ...document.querySelectorAll('.slab, .deck, .status, .heading, .tools, .corner'),
      ];
      const rects = boxes.map((box) => ({
        name: box.className,
        rect: box.getBoundingClientRect(),
      }));
      const outside = rects
        .filter(
          ({ rect }) =>
            rect.left < 0 || rect.top < 0 || rect.right > innerWidth || rect.bottom > innerHeight,
        )
        .map(({ name }) => `${name} is cut off`);
      const overlaps = rects.flatMap((a, index) =>
        rects
          .slice(index + 1)
          .filter(
            (b) =>
              Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left) > 1 &&
              Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top) > 1,
          )
          .map((b) => `${a.name} overlaps ${b.name}`),
      );
      return [...outside, ...overlaps];
    });
    expect(problems).toEqual([]);
  });
}
