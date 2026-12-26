const MODULUS = 2_147_483_647;
const MULTIPLIER = 48_271;

const BRANCHES = 7;
const TWIST = 0.3;
const CRACKS = 8;
const CRACK_STEPS = 6;

function seeded(seed: number): () => number {
  let state = seed;
  return () => (state = (state * MULTIPLIER) % MODULUS) / MODULUS;
}

const shown = (...numbers: number[]) => numbers.map((number) => number.toFixed(2)).join(' ');

export function frostFrom(x: number, y: number): string {
  const random = seeded(11);
  let path = '';

  function grow(x: number, y: number, angle: number, length: number, depth: number): void {
    const endX = x + Math.cos(angle) * length;
    const endY = y + Math.sin(angle) * length;
    const bend = length * 0.14 * (random() - 0.5);
    const middleX = (x + endX) / 2 - Math.sin(angle) * bend;
    const middleY = (y + endY) / 2 + Math.cos(angle) * bend;
    path += `M${shown(x, y)}Q${shown(middleX, middleY, endX, endY)}`;
    if (depth === 0) return;
    const twigs = depth > 1 ? 9 : 5;
    for (let twig = 1; twig < twigs; twig += 1) {
      const along = twig / twigs + random() * 0.05;
      const reach = length * (depth > 1 ? 0.24 : 0.34) * (1 - along * 0.6);
      for (const side of [-1, 1]) {
        grow(
          x + (endX - x) * along,
          y + (endY - y) * along,
          angle + side * 1.02,
          reach,
          depth - 1,
        );
      }
    }
  }

  for (let branch = 0; branch < BRANCHES; branch += 1) {
    const angle = (branch * Math.PI * 2) / BRANCHES + random() * TWIST;
    grow(x, y, angle, 6.4 + random() * 1.6, 2);
  }
  return path;
}

export function cracksFrom(x: number, y: number): string {
  const random = seeded(29);
  let path = '';
  for (let crack = 0; crack < CRACKS; crack += 1) {
    let angle = (crack * Math.PI) / 4 + random() * 0.5;
    let [atX, atY] = [x, y];
    path += `M${shown(atX, atY)}`;
    for (let step = 0; step < CRACK_STEPS; step += 1) {
      angle += (random() - 0.5) * 1.1;
      const length = 0.35 + random() * 0.55;
      atX += Math.cos(angle) * length;
      atY += Math.sin(angle) * length;
      path += `L${shown(atX, atY)}`;
      if (step !== 2) continue;
      const fork = angle + (random() > 0.5 ? 0.9 : -0.9);
      path += `L${shown(atX + Math.cos(fork) * 0.8, atY + Math.sin(fork) * 0.8)}M${shown(atX, atY)}`;
    }
  }
  return path;
}
