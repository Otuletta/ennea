import { pour, type Box } from './glass';
import type { Look } from './look';
import { bounce, clamp, easeIn, easeOut, mix, scatter, smooth, spring, wobble } from './motion';
import { pictureOf } from './pictures';
import {
  CELL,
  apart,
  castShadow,
  digit,
  glow,
  object,
  puff,
  rings,
  sheetFor,
  sparks,
  turning,
  type Brush,
} from './strokes';

export const BURNING = 1.65;
export const LOCKING = 1.5;
export const CRACKS_AT = [0.26, 0.42, 0.6, 1];

const SIDE = CELL * 3;

const inks = new Map<string, [number, number, number]>();

function tripletOf(color: string): [number, number, number] {
  let ink = inks.get(color);
  if (!ink) {
    const dot = sheetFor('ink', 1);
    dot.fillStyle = color;
    dot.fillRect(0, 0, 1, 1);
    const [red, green, blue] = dot.getImageData(0, 0, 1, 1).data;
    ink = [red! / 255, green! / 255, blue! / 255];
    inks.set(color, ink);
  }
  return ink;
}

export function burningDigit(
  brush: Brush,
  { isDark }: Look,
  mark: string,
  color: string,
  x: number,
  y: number,
  seconds: number,
): void {
  const t = seconds / BURNING;
  if (t <= 0 || t >= 1) return;
  const mask = sheetFor('digit', SIDE);
  digit(mask, mark, SIDE / 2, SIDE / 2, { color: '#f00' });
  const box = { x: x - SIDE / 2, y: y - SIDE / 2, width: SIDE, height: SIDE };
  const ink = tripletOf(color);
  pour(brush, 'fire', box, { seconds, amount: t, isDark, ink, texture: mask.canvas });

  const heat = smooth(0, 0.15, t) * (1 - smooth(0.7, 1, t));
  glow(brush, x, y, 120, (isDark ? 0.22 : 0.16) * heat);
  for (let ember = 0; ember < 14; ember += 1) {
    const age = (t * 1.5 + scatter(ember + x)) % 1;
    brush.fillStyle = `rgb(${age < 0.4 ? '252 196 110' : '204 96 40'} / ${heat * (1 - age)})`;
    brush.beginPath();
    brush.arc(
      x + (scatter(ember * 3) - 0.5) * 66 + Math.sin(age * 9 + ember) * 9,
      y + 26 - age * (90 + 70 * scatter(ember * 7)),
      1 + 2 * (1 - age) * scatter(ember * 5 + 1),
      0,
      7,
    );
    brush.fill();
  }
}

function link(brush: Brush, look: Look, length: number, isSide: boolean): void {
  const height = isSide ? 5.5 : 12;
  const metal = brush.createLinearGradient(0, -height - 5, 0, height + 5);
  for (const [stop, color] of [
    [0, '#f4f7fb'],
    [0.25, '#b7c1ce'],
    [0.5, '#6f7c8c'],
    [0.72, '#a9b4c2'],
    [1, '#566374'],
  ] as const) {
    metal.addColorStop(stop, color);
  }
  castShadow(brush, look, { blur: 6, across: 3, down: 6 });
  brush.strokeStyle = metal;
  brush.lineWidth = isSide ? 9 : 7.5;
  brush.beginPath();
  brush.roundRect(-length * 0.72, -height, length * 1.44, height * 2, height);
  brush.stroke();
}

function chain(
  brush: Brush,
  look: Look,
  [fromX, fromY, toX, toY]: [number, number, number, number],
  drawn: number,
): void {
  const links = 11;
  const angle = Math.atan2(toY - fromY, toX - fromX);
  const step = Math.hypot(toX - fromX, toY - fromY) / links;
  for (const isSide of [false, true]) {
    for (let index = isSide ? 1 : 0; index <= links; index += 2) {
      const along = index / links;
      if (along > drawn) continue;
      apart(brush, () => {
        brush.translate(mix(fromX, toX, along), mix(fromY, toY, along));
        brush.rotate(angle);
        link(brush, look, step * 0.8, isSide);
      });
    }
  }
}

export function chainedBlock(
  brush: Brush,
  look: Look,
  seconds: number,
  released: number,
  tug = 0,
): void {
  const dim = smooth(0.05, 0.75, seconds) * (1 - released);
  brush.fillStyle = look.isDark
    ? `rgb(16 21 27 / ${0.58 * dim})`
    : `rgb(214 221 230 / ${0.62 * dim})`;
  brush.fillRect(0, 0, SIDE, SIDE);
  const fallen = smooth(0.25, 1, released);
  apart(brush, () => {
    brush.globalAlpha *= 1 - fallen;
    brush.translate(tug * 0.4, fallen * 30);
    const drawn = easeOut(seconds / 0.8);
    chain(brush, look, [-14, -14, SIDE + 14, SIDE + 14], drawn);
    chain(brush, look, [SIDE + 14, -14, -14, SIDE + 14], drawn);
  });
  if (seconds < 0.55) return;
  const closed = released > 0 ? 1 - smooth(0, 0.3, released) : smooth(1.1, 1.35, seconds);
  const shut = seconds > 1.3 && seconds < 1.55 ? Math.sin(seconds * 70) * 2.2 : 0;
  const y = mix(-120, SIDE / 2 - 6, bounce((seconds - 0.55) / 0.6)) + fallen * 60;
  turning(brush, look, 'lock', closed, SIDE / 2 + shut + tug, y, 226, {
    alpha: 1 - fallen,
    turn: fallen * 0.12 + tug * 0.004,
    blur: 20,
    down: 16,
  });
}

export function litBomb(
  brush: Brush,
  look: Look,
  x: number,
  y: number,
  { seconds, urgency, count }: { seconds: number; urgency: number; count: number },
): void {
  const size = spring(seconds / 0.5);
  const beat = 1 + 0.05 * Math.max(0, Math.sin(seconds * (4 + urgency * 8)));
  const sway = Math.sin(seconds * (5 + urgency * 6)) * (0.02 + 0.03 * urgency);
  apart(brush, () => {
    brush.translate(x + 2, y + 2);
    brush.scale(size * beat, size * beat);
    brush.rotate(sway);
    object(brush, look, 'bomb', 0, 0, 130, { blur: 14 });
    brush.font = "600 34px 'DM Sans Variable', sans-serif";
    brush.textAlign = 'center';
    brush.fillStyle = '#f6e7cf';
    brush.fillText(String(count), 0, 37);
  });
  glow(brush, x - 14, y - 60, 40, 0.9);
  sparks(brush, x - 14, y - 60, { count: 16, seconds, speed: 52, seed: 3 });
}

export function explosion(brush: Brush, look: Look, x: number, y: number, seconds: number): void {
  if (seconds < 0.16) glow(brush, x, y, 300 * (0.4 + seconds * 5), 0.95 * (1 - seconds / 0.2));
  if (seconds > 1.3) return;
  const spread = easeOut(seconds / 0.9);
  const alpha = 1 - smooth(0.35, 1.3, seconds);
  const age = seconds * 2;
  puff(brush, look, x, y - seconds * 26, SIDE * (0.1 + 0.3 * spread), {
    seconds: age,
    seed: 1,
    alpha: alpha * 0.95,
    isSooty: true,
    detail: 0.6,
  });
  puff(brush, look, x - 26, y - 22 - seconds * 48, SIDE * (0.06 + 0.22 * spread), {
    seconds: age,
    seed: 2.4,
    alpha: alpha * 0.8,
    detail: 0.6,
  });
  if (seconds < 0.5) sparks(brush, x, y, { count: 26, seconds, speed: 190, seed: 40 });
}

export function thrownDigit(
  brush: Brush,
  mark: string,
  color: string,
  x: number,
  y: number,
  seconds: number,
  [across, up, spin]: readonly [number, number, number],
): void {
  digit(brush, mark, x + across * seconds * 1.6, y - up * seconds + 560 * seconds * seconds, {
    color,
    turn: spin * seconds,
    alpha: 1 - smooth(0.5, 0.85, seconds),
  });
}

interface Crack {
  points: { x: number; y: number; after: number }[];
  width: number;
}

const ORIGIN = { x: 262, y: 192 };
const RAYS = 9;

const cracks: Crack[] = (() => {
  const all: Crack[] = [];
  function split(
    from: { x: number; y: number; after: number },
    to: { x: number; y: number },
    width: number,
    seed: number,
    rough = 1,
  ) {
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    const steps = Math.max(2, Math.round(length / 26));
    const [acrossX, acrossY] = [-(to.y - from.y) / length, (to.x - from.x) / length];
    const points = Array.from({ length: steps + 1 }, (_, step) => {
      const along = step / steps;
      const isEnd = step === 0 || step === steps;
      const off = isEnd ? 0 : (scatter(seed + step * 1.9) - 0.5) * 9 * rough;
      return {
        x: mix(from.x, to.x, along) + acrossX * off,
        y: mix(from.y, to.y, along) + acrossY * off,
        after: from.after + (length * along) / 1500,
      };
    });
    all.push({ points, width });
    return points;
  }

  const rays = Array.from({ length: RAYS }, (_, ray) => {
    const angle = ray * 0.698 + 0.42 * (scatter(ray + 2) - 0.5);
    const end = { x: ORIGIN.x + Math.cos(angle) * 470, y: ORIGIN.y + Math.sin(angle) * 470 };
    return { angle, points: split({ ...ORIGIN, after: 0 }, end, 6.2, ray * 17 + 3) };
  });
  rays.forEach(({ angle, points }, ray) => {
    const next = rays[(ray + 1) % RAYS]!.points;
    const at = (line: typeof points, step: number, seed: number) =>
      line[Math.min(step + Math.floor(scatter(seed) * 2), line.length - 1)]!;
    [
      [2, 3],
      [6, 5],
      [10, 11],
    ].forEach(([here, there], round) => {
      if (scatter(ray * 7 + round) >= 0.82) return;
      const from = at(points, here!, ray + round);
      const to = at(next, there!, ray * 3 + round);
      const later = { ...from, after: from.after + 0.02 };
      split(later, to, 3.4 - round * 0.5, ray * 31 + round * 7, 0.8);
    });
    for (let twig = 0; twig < 3; twig += 1) {
      const from = points[3 + twig * 4 + Math.floor(scatter(ray * 5 + twig) * 2)];
      if (!from) continue;
      const side = scatter(ray + twig * 3) < 0.5 ? -1 : 1;
      const way = angle + side * (0.35 + 0.5 * scatter(ray * 9 + twig));
      const length = 34 + 70 * scatter(ray * 2 + twig);
      const to = { x: from.x + Math.cos(way) * length, y: from.y + Math.sin(way) * length };
      split({ ...from, after: from.after + 0.02 }, to, 2.6, ray * 13 + twig, 0.6);
    }
  });
  return all;
})();

function crackMap(progress: number): HTMLCanvasElement {
  const brush = sheetFor('cracks', SIDE);
  brush.fillStyle = 'rgb(0 128 0)';
  brush.fillRect(0, 0, SIDE, SIDE);
  if (progress <= 0) return brush.canvas;
  const rays = cracks.filter(({ width }) => width > 6);
  rays.forEach(({ points }, ray) => {
    const next = rays[(ray + 1) % rays.length]!.points;
    const level = 128 + (scatter(ray + 5) - 0.5) * 200 * clamp(progress * 2);
    brush.fillStyle = `rgb(0 ${Math.round(level)} 0)`;
    brush.beginPath();
    for (const { x, y } of [...points, ...next.toReversed()]) brush.lineTo(x, y);
    brush.fill();
  });
  brush.lineCap = 'round';
  brush.globalCompositeOperation = 'lighter';
  const reached = progress * 0.42;
  for (const { points, width } of cracks) {
    for (const [share, alpha] of [
      [1.7, 0.28],
      [1, 0.5],
      [0.4, 0.9],
    ] as const) {
      brush.strokeStyle = `rgb(255 0 0 / ${alpha})`;
      points.slice(1).forEach((to, index) => {
        const from = points[index]!;
        if (from.after >= reached) return;
        const thin = 1 - (0.5 * (index + 1)) / points.length;
        brush.lineWidth = width * share * 0.62 * thin * clamp((reached - from.after) * 18);
        brush.beginPath();
        brush.moveTo(from.x, from.y);
        brush.lineTo(to.x, to.y);
        brush.stroke();
      });
    }
  }
  brush.globalCompositeOperation = 'source-over';
  return brush.canvas;
}

export function crackedIce(
  brush: Brush,
  { isDark }: Look,
  box: Box,
  amount: number,
  progress: number,
): void {
  if (amount <= 0) return;
  const texture = crackMap(progress);
  pour(brush, 'ice', box, { amount, variant: smooth(0.1, 0.6, progress), isDark, texture });
}

export function frost(
  brush: Brush,
  { isDark }: Look,
  box: Box,
  amount: number,
  seconds: number,
): boolean {
  if (amount <= 0.01) return true;
  return pour(brush, 'frost', box, { amount, seconds, isDark, texture: pictureOf('frost') });
}

const CRUMBS = 16;

export function crumbs(brush: Brush, x: number, y: number, seconds: number, count = CRUMBS): void {
  apart(brush, () => {
    brush.lineCap = 'round';
    for (let crumb = 0; crumb < count; crumb += 1) {
      const age = seconds - 0.1 - crumb * 0.045;
      if (age <= 0 || age > 1.9) continue;
      apart(brush, () => {
        brush.globalAlpha *= clamp(age * 8) * (1 - smooth(1.1, 1.9, age));
        brush.translate(
          x + (scatter(crumb + x) - 0.5) * 92,
          y + 4 + scatter(crumb * 3 + x) * 40 + 16 * easeOut(age * 2),
        );
        brush.rotate(scatter(crumb * 7) * 6);
        brush.strokeStyle = crumb % 3 > 0 ? '#8e98a5' : '#c4cad2';
        brush.lineWidth = 3.4 + 1.6 * scatter(crumb * 9);
        brush.beginPath();
        brush.moveTo(-5 - 2 * scatter(crumb), 0);
        brush.quadraticCurveTo(0, 5 * scatter(crumb * 4), 4 + 3 * scatter(crumb), -1);
        brush.stroke();
      });
    }
  });
}

export function smudge(brush: Brush, { isDark }: Look, x: number, y: number, alpha: number): void {
  if (alpha <= 0) return;
  const tone = isDark ? '160 171 185' : '77 89 103';
  for (let trace = 0; trace < 4; trace += 1) {
    apart(brush, () => {
      brush.translate(x + (trace - 1.5) * 17, y + (trace % 2 > 0 ? 5 : -5));
      brush.rotate(-0.5);
      brush.scale(1, 0.34);
      const grey = brush.createRadialGradient(0, 0, 0, 0, 0, 46);
      grey.addColorStop(0, `rgb(${tone} / ${alpha * 0.5})`);
      grey.addColorStop(1, `rgb(${tone} / 0)`);
      brush.fillStyle = grey;
      brush.fillRect(-46, -46, 92, 92);
    });
  }
}

export function eraser(
  brush: Brush,
  look: Look,
  x: number,
  y: number,
  seconds: number,
  isRubbing: boolean,
): void {
  object(brush, look, 'power/amnesia', x + 46, y - 26, 168, {
    turn: isRubbing ? Math.sin(seconds * 22) * 0.05 : 0,
    down: isRubbing ? 9 : 22,
    blur: isRubbing ? 9 : 20,
  });
}

export function pencil(
  brush: Brush,
  look: Look,
  x: number,
  y: number,
  seconds: number,
  { alpha = 1, isWriting = true } = {},
): void {
  const size = 230;
  const [across, up] = [isWriting ? Math.sin(seconds * 38) * 9 : 0, isWriting ? 0 : 16];
  const lean = isWriting ? Math.sin(seconds * 19) * 0.035 : 0;
  object(brush, look, 'power/autoNotes', x + size * 0.383 + across, y - size * 0.484 - up, size, {
    turn: lean,
    alpha,
    down: isWriting ? 8 : 22,
    blur: isWriting ? 9 : 20,
  });
}

export const TOSS = 2.5;

export function tossedCoin(brush: Brush, look: Look, x: number, y: number, seconds: number): void {
  const up = clamp(seconds / 1.05);
  const fall = easeIn((seconds - 1.75) / 0.75);
  const lift = mix(0, 164, smooth(0, 1, seconds < 1 ? Math.sin((up * Math.PI) / 2) : 1));
  const height = y + lift - Math.sin(up * Math.PI) * 96 + fall * 330;
  turning(brush, look, 'coin', clamp((seconds - 0.1) / 0.95), x, height, 148, {
    alpha: clamp(seconds * 8) * (1 - smooth(0.55, 1, fall)),
    blur: 18,
    down: 16 + 10 * Math.sin(clamp(seconds) * Math.PI),
  });
}

export const DOUBLING = 1.25;

export function doubled(brush: Brush, look: Look, x: number, y: number, seconds: number): void {
  if (seconds <= 0 || seconds >= DOUBLING) return;
  apart(brush, () => {
    brush.globalAlpha *= clamp(seconds * 7) * (1 - smooth(0.85, DOUBLING, seconds));
    brush.translate(x + 50, y - 36 - 18 * easeOut(seconds));
    const size = spring(seconds / 0.3);
    brush.scale(size, size);
    object(brush, look, 'token', 0, 0, 74, { blur: 10, across: 0, down: 4 });
    brush.font = "38px 'DM Serif Display', serif";
    brush.textAlign = 'center';
    brush.fillStyle = '#5b3610';
    brush.fillText('×2', 0, 13);
  });
}

export function warmth(
  brush: Brush,
  { isDark }: Look,
  box: Box,
  amount: number,
  seconds: number,
): void {
  const { x, y, width, height } = box;
  const heat = brush.createLinearGradient(0, y + height, 0, y);
  const tone = isDark ? '206 116 52' : '244 176 104';
  heat.addColorStop(0, `rgb(${tone} / ${0.5 * amount})`);
  heat.addColorStop(0.5, `rgb(${tone} / ${0.22 * amount})`);
  heat.addColorStop(1, `rgb(${tone} / ${0.06 * amount})`);
  brush.fillStyle = heat;
  brush.fillRect(x, y, width, height);
  for (let ember = 0; ember < 26; ember += 1) {
    const t = (seconds * 0.42 + scatter(ember)) % 1;
    const alpha = amount * Math.sin(t * Math.PI) * 0.9;
    brush.fillStyle = `rgb(${isDark ? '250 190 110' : '206 118 44'} / ${alpha})`;
    brush.beginPath();
    brush.arc(
      x + scatter(ember * 3) * width + Math.sin(t * 7 + ember) * 12,
      y + height * (1.05 - t * 1.1),
      1.3 + 2.1 * scatter(ember * 5),
      0,
      7,
    );
    brush.fill();
  }
}

export const LENS = 74;

export function magnifier(brush: Brush, look: Look, x: number, y: number, alpha = 1): void {
  object(brush, look, 'power/reveal', x + 21, y + 37, 268, {
    alpha,
    blur: 20,
    across: 10,
    down: 20,
  });
}

export function guard(
  brush: Brush,
  look: Look,
  name: 'shield' | 'mirror',
  x: number,
  y: number,
  { seconds, hit, leaving }: { seconds: number; hit: number; leaving: number },
): void {
  const after = seconds - hit;
  const recoil = wobble(after, 0.4, 24) * 7;
  if (after > 0) {
    const color = look.isDark ? '#aec2db' : '#5b7698';
    rings(brush, x, y, { seconds: after * 1.5, from: 100, by: 170, color });
  }
  object(brush, look, `power/${name}`, x - recoil, y + recoil * 0.3, 262, {
    scale: spring(seconds / 0.5) * (1 + 0.05 * leaving),
    alpha: 1 - leaving,
    blur: 26,
    down: 20,
  });
  if (after > 0 && after < 0.3) {
    sparks(brush, x + 64, y - 40, { count: 14, seconds: after, speed: 90, seed: 9 });
    glow(brush, x + 64, y - 40, 60, 0.8 * (1 - after / 0.3));
  }
}

export function lampBeam(
  brush: Brush,
  look: Look,
  side: number,
  lamp: { x: number; y: number },
  to: { x: number; y: number },
  { amount, seconds, size }: { amount: number; seconds: number; size: number },
): void {
  const angle = Math.atan2(to.y - lamp.y, to.x - lamp.x);
  const mouth = {
    x: lamp.x + Math.cos(angle) * 44 * size,
    y: lamp.y + Math.sin(angle) * 44 * size,
  };
  if (amount > 0) {
    const area = [mouth.x / side, mouth.y / side, to.x / side, to.y / side] as const;
    const box = { x: 0, y: 0, width: side, height: side };
    pour(brush, 'beam', box, {
      amount,
      seconds,
      area,
      variant: (size * SIDE) / side,
      isDark: look.isDark,
      detail: 0.5,
    });
  }
  object(brush, look, 'lamp', lamp.x, lamp.y, 150 * size, {
    turn: angle - Math.PI / 2,
    alpha: clamp(amount * 3),
    blur: 16,
  });
}

export const FALLING = 1.6;
const ROW = { x: 73, y: 220, toX: 367, toY: 367, left: 96, top: 188, width: 304, height: 192 };

export function dominoes(
  brush: Brush,
  look: Look,
  from: { x: number; y: number },
  to: { x: number; y: number },
  seconds: number,
): void {
  const alpha = smooth(-0.65, -0.35, seconds) * (1 - smooth(2.05, 2.65, seconds));
  const picture = pictureOf('domino');
  if (alpha <= 0 || !picture) return;
  const [across, down] = [ROW.toX - ROW.x, ROW.toY - ROW.y];
  const turn = Math.atan2(to.y - from.y, to.x - from.x) - Math.atan2(down, across);
  const stretch = Math.hypot(to.x - from.x, to.y - from.y) / Math.hypot(across, down);
  const frame = clamp(Math.round((seconds / FALLING) * 47), 0, 47);
  apart(brush, () => {
    brush.globalAlpha *= alpha;
    castShadow(brush, look, { across: 5, down: 10 });
    brush.translate(from.x, from.y);
    brush.rotate(turn);
    brush.scale(stretch, stretch);
    brush.drawImage(
      picture,
      (frame % 6) * ROW.width,
      Math.floor(frame / 6) * ROW.height,
      ROW.width,
      ROW.height,
      ROW.left - ROW.x,
      ROW.top - ROW.y,
      ROW.width,
      ROW.height,
    );
  });
}

export function turningCard(
  brush: Brush,
  look: Look,
  mark: string,
  x: number,
  y: number,
  size: number,
  { flip, alpha, turn }: { flip: number; alpha: number; turn: number },
): void {
  if (alpha <= 0) return;
  turning(brush, look, 'card', flip, x, y, size * 1.12, {
    alpha,
    turn,
    blur: 26 * (size / 330) + 6,
    down: 24 * (size / 330) + 4,
  });
  const facing = Math.cos((1 - flip) * Math.PI);
  if (facing <= 0.04) return;
  apart(brush, () => {
    brush.translate(x, y);
    brush.rotate(turn);
    brush.scale(facing, 1);
    digit(brush, mark, 0, 0, { color: '#93591c', scale: size / 150, alpha });
  });
}

export function goldenCell(
  brush: Brush,
  x: number,
  y: number,
  size: number,
  { amount, sheen, isDark }: { amount: number; sheen: number; isDark: boolean },
): void {
  const box = { x: x - size / 2, y: y - size / 2, width: size, height: size };
  apart(brush, () => {
    brush.shadowColor = isDark ? 'rgb(0 0 0 / 0.6)' : 'rgb(110 70 20 / 0.45)';
    brush.shadowBlur = 8;
    brush.shadowOffsetY = 3;
    pour(brush, 'gold', box, { amount, seconds: sheen });
  });
}

export function hangingBulb(
  brush: Brush,
  look: Look,
  x: number,
  y: number,
  turn: number,
  isOn: boolean,
): void {
  apart(brush, () => {
    brush.translate(x, y);
    brush.rotate(turn);
    brush.strokeStyle = look.isDark ? '#0b0e12' : '#2b3542';
    brush.lineWidth = 4;
    brush.beginPath();
    brush.moveTo(0, 0);
    brush.lineTo(0, 52);
    brush.stroke();
    if (isOn) glow(brush, 0, 118, 120, look.isDark ? 0.75 : 0.85, '250 196 112');
    object(brush, look, 'bulb', 0, 104, 128, { turn: Math.PI, strength: isOn ? 0.6 : 0.3 });
    if (isOn) glow(brush, 0, 120, 54, 0.95, '255 206 128');
  });
}
