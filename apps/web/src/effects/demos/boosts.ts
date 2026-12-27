import type { Boost } from '@sudoku/model';

import { pour } from '../glass';
import type { Look } from '../look';
import { clamp, easeIn, easeOut, mix, scatter, smooth, spring, wobble } from '../motion';
import { framesOf } from '../pictures';
import { apart, digit, glow, object, puff, sheetFor, turning, type Brush } from '../strokes';
import {
  FALLING,
  LENS,
  dominoes,
  doubled,
  guard,
  lampBeam,
  magnifier,
  pencil,
  turningCard,
  warmth,
} from '../things';
import { SIDE, block, ground, middle, scene, standing, type Demo } from './block';

const WHOLE = { x: 0, y: 0, width: SIDE, height: SIDE };
const FLOOR = 372;

const WINS: [cell: number, mark: number, at: number][] = [
  [1, 3, 1.35],
  [3, 5, 2.35],
];

const fever: Demo = {
  length: 4.8,
  draw(brush, look, seconds) {
    const shown = WINS.filter(([, , at]) => seconds > at);
    const alpha = 1 - smooth(4.2, 4.7, seconds);
    block(brush, look, {
      added: Object.fromEntries(
        shown.map(([cell, mark, at]) => [
          cell,
          { mark, color: look.mine, scale: spring((seconds - at) / 0.35), alpha },
        ]),
      ),
    });
    const amount = smooth(0.1, 1, seconds) * (1 - smooth(4, 4.75, seconds));
    warmth(brush, look, WHOLE, amount, seconds);
    for (const [cell, , at] of shown) {
      const { x, y } = middle(cell);
      doubled(brush, look, x, Math.max(84, y), seconds - at - 0.1);
    }
  },
};

const STOPS: [at: number, x: number, y: number][] = [
  [0, 520, 470],
  [0.8, 90, 250],
  [1.35, 250, 330],
  [1.95, 220, 73],
  [3, 220, 73],
  [3.9, 560, 470],
];

function between(stops: readonly [number, number, number][], seconds: number) {
  const next = stops.findIndex(([at]) => seconds < at);
  const [, lastX, lastY] = stops.at(-1)!;
  if (next === -1) return { x: lastX, y: lastY };
  const [to, toX, toY] = stops[next]!;
  const [from, fromX, fromY] = stops[Math.max(0, next - 1)]!;
  const along = smooth(from, to, seconds);
  return { x: mix(fromX, toX, along), y: mix(fromY, toY, along) };
}

const reveal: Demo = {
  length: 4.8,
  draw(brush, look, seconds) {
    const answer = (alpha: number) => ({ 1: { mark: 3, color: look.mine, alpha } });
    const isFound = seconds > 2.45;
    block(brush, look, isFound ? { added: answer(1 - smooth(4.3, 4.75, seconds)) } : {});
    if (seconds >= 3.9) return;
    const { x, y } = between(STOPS, seconds);
    magnifier(brush, look, x, y);
    const under = sheetFor('under', SIDE);
    block(under, look, { added: answer(smooth(1.5, 2.1, seconds)) });
    apart(brush, () => {
      brush.beginPath();
      brush.arc(x, y, LENS, 0, Math.PI * 2);
      brush.clip();
      brush.translate(x, y);
      brush.scale(1.42, 1.42);
      brush.translate(-x, -y);
      brush.drawImage(under.canvas, 0, 0, SIDE, SIDE);
    });
    apart(brush, () => {
      const shine = brush.createRadialGradient(x - 31, y - 34, 0, x - 31, y - 34, 40);
      shine.addColorStop(0, 'rgb(255 255 255 / 0.4)');
      shine.addColorStop(1, 'rgb(255 255 255 / 0)');
      brush.beginPath();
      brush.arc(x, y, LENS, 0, Math.PI * 2);
      brush.fillStyle = shine;
      brush.fill();
      brush.strokeStyle = 'rgb(20 28 38 / 0.18)';
      brush.lineWidth = 5;
      brush.stroke();
    });
  },
};

const HIT = 1.75;

const shield: Demo = {
  length: 4.6,
  draw(brush, look, seconds) {
    block(brush, look);
    const [x, y] = [SIDE / 2, SIDE / 2];
    const leaving = smooth(3.3, 4.1, seconds);
    if (seconds > 0.1) {
      guard(brush, look, 'shield', x, y, { seconds: seconds - 0.1, hit: HIT - 0.1, leaving });
    }
    const after = seconds - HIT;
    if (seconds < 1.1 || after > 0.95) return;
    const along = clamp((seconds - 1.1) / (HIT - 1.1));
    const thrown =
      after < 0
        ? {
            x: mix(SIDE + 40, x + 64, easeIn(along) * 0.3 + along * 0.7),
            y: mix(20, y - 40, along),
            turn: along * 2,
            scale: mix(1.5, 1, along),
          }
        : {
            x: x + 64 + after * 190,
            y: y - 40 - 210 * after + 620 * after * after,
            turn: 2 + after * 7,
            scale: 1,
          };
    digit(brush, 7, thrown.x, thrown.y, {
      color: look.harm,
      turn: thrown.turn,
      scale: thrown.scale,
      alpha: 1 - smooth(0.6, 0.95, after),
    });
  },
};

const LOOKS_AT: [number, number, number][] = [
  [0.4, 300, 120],
  [1.3, 120, 236],
  [2.2, 367, 367],
];

const spotlight: Demo = {
  length: 5,
  draw(brush, look, seconds) {
    block(brush, look);
    const amount = smooth(0.35, 0.7, seconds) * (1 - smooth(4.3, 4.85, seconds));
    const found = smooth(2.2, 2.6, seconds) * (1 - smooth(4.3, 4.7, seconds));
    const to = between(LOOKS_AT, seconds);
    if (found > 0) {
      const { x, y } = middle(8);
      apart(brush, () => {
        brush.globalAlpha = found;
        brush.strokeStyle = look.accent;
        brush.lineWidth = 5;
        brush.beginPath();
        brush.roundRect(x - 64, y - 64, 128, 128, 20);
        brush.stroke();
      });
    }
    lampBeam(brush, look, SIDE, { x: 60, y: 50 }, to, { amount, seconds, size: 1 });
    if (amount < 0.34) object(brush, look, 'lamp', 60, 50, 150, { turn: -Math.PI / 2 + 0.7 });
  },
};

const domino: Demo = {
  length: 4.6,
  draw(brush, look, seconds) {
    const alpha = 1 - smooth(4.1, 4.5, seconds);
    const isDone = seconds > 2.35;
    block(brush, look, {
      lit: {
        3: { color: look.chosen, alpha: smooth(0.25, 0.45, seconds) * alpha },
        8: { color: look.same, alpha: smooth(2.25, 2.5, seconds) * alpha },
      },
      added: {
        3: {
          mark: 5,
          color: look.chosenInk,
          scale: spring((seconds - 0.3) / 0.3),
          alpha: seconds > 0.3 ? alpha : 0,
        },
        8: {
          mark: 7,
          color: look.mine,
          scale: spring((seconds - 2.35) / 0.35),
          alpha: isDone ? alpha : 0,
        },
      },
    });
    dominoes(brush, look, middle(3), middle(8), ((seconds - 0.75) / 1.6) * FALLING);
  },
};

const wildcard: Demo = {
  length: 4.8,
  draw(brush, look, seconds) {
    const { x, y } = middle(1);
    const end = 1 - smooth(4.3, 4.75, seconds);
    const landed = smooth(2.35, 2.9, seconds);
    block(brush, look, {
      lit: {
        1: {
          color: look.chosen,
          alpha: smooth(1.9, 2.3, seconds) * (1 - smooth(3.1, 3.7, seconds)),
        },
      },
      added: { 1: { mark: 3, color: look.mine, alpha: landed * end } },
    });
    const moved = smooth(1.5, 2.35, seconds);
    const flip = smooth(1.25, 2.05, seconds);
    const rise = mix(SIDE + 260, SIDE / 2, easeOut(seconds / 0.8));
    turningCard(
      brush,
      look,
      '3',
      mix(SIDE / 2, x, moved),
      rise - (SIDE / 2 - y) * moved,
      mix(330, 150, moved),
      {
        flip,
        alpha: 1 - smooth(2.5, 3, seconds),
        turn: -0.1 * (1 - smooth(1.2, 2.2, seconds)) + Math.sin(seconds * 3) * 0.012,
      },
    );
  },
};

const counterattack: Demo = {
  length: 4.8,
  draw(brush, look, seconds) {
    scene(brush, look);
    const flight = seconds - 1.35;
    const hit = flight - 0.55;
    const held = smooth(0.05, 0.7, hit) * (1 - smooth(2.1, 2.8, hit));
    standing(brush, look, 3, 338, FLOOR, 250, look.crowd[2]!, {
      turn: wobble(hit, 0.5, 14) * 0.08,
    });
    const pull = flight < 0 ? smooth(0.3, 1.1, seconds) : Math.max(0, 1 - flight * 9);
    ground(brush, look, 108, FLOOR + 6, 62, 10);
    apart(brush, () => {
      brush.translate(108, FLOOR);
      brush.rotate(wobble(flight, 0.5, 40) * 0.05 - 0.04 * pull);
      const last = framesOf('sling') - 1;
      turning(brush, look, 'sling', Math.round(pull * last) / last, 0, -98, 380, {
        strength: 0.5,
        across: 3,
        down: 5,
      });
    });
    if (seconds > 0.15 && flight < 0) {
      const size = 40 * smooth(0.15, 0.7, seconds);
      puff(brush, look, 108 - 92 * pull, FLOOR - 198 + 41 * pull, size, { seconds, seed: 3 });
    } else if (hit < 0) {
      for (let trace = 3; trace >= 0; trace -= 1) {
        const along = flight / 0.55 - trace * 0.07;
        if (along <= 0) continue;
        const height = mix(FLOOR - 198, FLOOR - 110, along) - Math.sin(along * Math.PI) * 78;
        const alpha = 1 - trace * 0.24;
        puff(brush, look, mix(112, 338, along), height, 44 - trace * 6, {
          seconds,
          seed: 3 + trace,
          alpha,
        });
      }
    }
    if (held <= 0.01) return;
    const grown = easeOut(hit * 2);
    const age = seconds * 0.8;
    puff(brush, look, 338, FLOOR - 96, mix(60, 150, grown), {
      seconds: age + 1,
      seed: 5,
      alpha: held * 0.97,
    });
    puff(brush, look, 318, FLOOR - 60, mix(40, 118, grown), {
      seconds: age + 3,
      seed: 8,
      alpha: held * 0.85,
    });
  },
};

const BOUNCE = 1.6;

const mirror: Demo = {
  length: 4.8,
  draw(brush, look, seconds) {
    scene(brush, look);
    standing(brush, look, 2, 96, FLOOR, 210, look.crowd[1]!);
    const [glassX, glassY] = [312, 206];
    const after = seconds - BOUNCE;
    const recoil = wobble(after, 0.4, 22) * 6;
    ground(brush, look, glassX + 32, FLOOR + 8, 60, 10);
    object(brush, look, 'power/mirror', glassX + recoil, glassY, 372, {
      strength: 0.5,
      across: 4,
      down: 8,
    });
    reflection(brush, look, glassX + recoil - 20, glassY - 48);

    const xAt = (along: number) => mix(150, glassX - 34, along);
    const yAt = (along: number) =>
      mix(FLOOR - 90, glassY - 40, along) - Math.sin(along * Math.PI) * 46;
    if (seconds > 0.5 && after < 0) {
      const along = clamp((seconds - 0.7) / 0.9);
      puff(brush, look, xAt(along), yAt(along), 46 * smooth(0.5, 0.8, seconds), {
        seconds,
        seed: 3,
      });
      return;
    }
    if (after < 0 || after > 3.3) return;
    const along = 1 - easeOut(after / 0.9);
    const settled = after - 0.6;
    const drop = smooth(0, 0.5, settled);
    puff(
      brush,
      look,
      mix(xAt(along), 96, drop),
      mix(yAt(along), FLOOR - 74, drop),
      mix(46, 138, easeOut(settled * 1.6)),
      { seconds, seed: 3, alpha: 1 - smooth(1.7, 2.6, settled) },
    );
    if (after < 0.3) {
      glow(brush, glassX - 34, glassY - 40, 90, 0.8 * (1 - after / 0.3), '174 194 219');
    }
  },
};

function reflection(brush: Brush, look: Look, x: number, y: number): void {
  apart(brush, () => {
    brush.translate(x, y);
    brush.rotate(-0.2);
    brush.beginPath();
    brush.ellipse(0, 0, 80, 99, 0, 0, Math.PI * 2);
    brush.clip();
    brush.rotate(0.2);
    brush.globalAlpha = 0.62;
    brush.scale(-1, 1);
    brush.font = "138px 'DM Serif Display', serif";
    brush.textAlign = 'center';
    brush.fillStyle = look.crowd[1]!;
    brush.fillText('2', 6, 58);
  });
}

const theft: Demo = {
  length: 5,
  draw(brush, look, seconds) {
    scene(brush, look);
    const going = smooth(0.7, 1.7, seconds);
    const back = smooth(2.4, 3.4, seconds);
    const isGoing = going > 0 && going < 1;
    const isBack = back > 0 && back < 1;
    const x = mix(96, 232, going) - 136 * back;
    const step = isGoing || isBack ? Math.abs(Math.sin(seconds * 11)) * 9 : 0;
    const turn = (isGoing ? 0.09 : 0) - (isBack ? 0.09 : 0);
    const grab = smooth(1.75, 2.25, seconds);
    const end = smooth(4.4, 4.9, seconds);
    const startled = seconds > 2.2 && seconds < 2.8 ? Math.sin((seconds - 2.2) * 16) * 0.05 : 0;
    standing(brush, look, 4, 338, FLOOR, 230, look.crowd[3]!, { turn: startled });
    standing(brush, look, 1, x, FLOOR, 230, look.crowd[0]!, { turn, lift: step });
    const maskY = mix(80, FLOOR - 122, easeOut((seconds - 0.15) / 0.4)) - step;
    object(brush, look, 'power/theft', x + turn * 120 - 4, maskY, 132, {
      turn,
      alpha: smooth(0.15, 0.5, seconds) * (1 - end),
      strength: 0.5,
      across: 3,
      down: 5,
    });
    const lootX = mix(mix(338, x, grab), 338, end);
    const swing = Math.sin(grab * Math.PI);
    const lootY = FLOOR - 218 - swing * 60 - (grab >= 1 ? step : 0) + Math.sin(seconds * 2.5) * 4;
    object(brush, look, 'power/shield', lootX, lootY, 92, {
      blur: 14,
      down: 10,
      turn: swing * -0.4,
    });
  },
};

const BLANKS: [cell: number, at: number][] = [
  [1, 0.7],
  [3, 1.65],
  [8, 2.6],
];
const MISSING = [3, 5, 7];
const STROKE = 0.24;

const noteSpot = (cell: number, mark: number) => {
  const { x, y } = middle(cell);
  return { x: x + ((mark - 1) % 3) * 40 - 40, y: y + Math.floor((mark - 1) / 3) * 40 - 40 };
};

const LINES = BLANKS.flatMap(([cell, at]) =>
  MISSING.map((mark, order) => ({ mark, at: at + order * STROKE, ...noteSpot(cell, mark) })),
);

const PATH: [number, number, number][] = [
  [0, 560, -80],
  ...LINES.map(({ at, x, y }): [number, number, number] => [at, x, y]),
  [3.4, LINES.at(-1)!.x, LINES.at(-1)!.y],
  [4, 600, 60],
];

const autoNotes: Demo = {
  length: 5.2,
  draw(brush, look, seconds) {
    block(brush, look);
    const end = 1 - smooth(4.6, 5.1, seconds);
    for (const { mark, at, x, y } of LINES) {
      const shown = smooth(at, at + 0.16, seconds) * end;
      if (shown > 0) {
        digitNote(brush, look, mark, x, y, shown);
      }
    }
    if (seconds >= 4) return;
    const { x, y } = between(PATH, seconds);
    const isWriting = LINES.some(({ at }) => seconds > at - 0.02 && seconds < at + STROKE);
    pencil(brush, look, x, y + 8, seconds, { isWriting });
  },
};

function digitNote(
  brush: Brush,
  look: Look,
  mark: number,
  x: number,
  y: number,
  alpha: number,
): void {
  apart(brush, () => {
    brush.globalAlpha = alpha;
    brush.font = "38px 'DM Sans Variable', sans-serif";
    brush.textAlign = 'center';
    brush.textBaseline = 'middle';
    brush.fillStyle = look.soft;
    brush.fillText(String(mark), x, y);
  });
}

const FLAKES = Array.from({ length: 150 }, (_, flake) => ({
  x: scatter(flake + 1),
  y: scatter(flake * 3 + 2),
  near: 0.35 + 0.65 * scatter(flake * 5 + 3),
  sway: scatter(flake * 7),
}));

const CROWD: [mark: number, x: number][] = [
  [2, 80],
  [3, 218],
  [4, 358],
];

const blizzard: Demo = {
  length: 5,
  draw(brush, look, seconds) {
    const floor = 360;
    const { isDark } = look;
    scene(brush, look);
    const wind = smooth(0.1, 0.9, seconds) * (1 - smooth(3.9, 4.8, seconds));
    const settled = smooth(0.8, 3, seconds) * (1 - smooth(4, 4.9, seconds));
    const outline = sheetFor('crowd', SIDE);
    CROWD.forEach(([mark, x], index) => {
      const turn = wind * (0.035 + 0.012 * Math.sin(seconds * 7 + index));
      standing(brush, look, mark, x, floor, 196, look.crowd[index + 1]!, { turn });
      standing(outline, look, mark, x, floor, 196, '#000', { turn, hasShadow: false });
    });
    drift(brush, look, floor, settled);
    if (settled > 0.02) {
      pour(brush, 'snowcap', WHOLE, { amount: settled, isDark, texture: outline.canvas });
    }
    for (const { x, y, near, sway } of FLAKES) {
      const across = ((x * 1.3 + seconds * (0.55 + 0.75 * near)) % 1.3) - 0.15;
      const swing = 0.025 * Math.sin(seconds * 5 + sway * 9);
      const down = ((y * 1.2 + seconds * (0.24 + 0.34 * near) + swing) % 1.2) - 0.1;
      const size = 1.2 + 3.6 * near * near;
      apart(brush, () => {
        brush.translate(across * SIDE, down * SIDE);
        brush.rotate(0.5);
        brush.globalAlpha = Math.max(0, wind * (0.45 + 0.5 * near));
        brush.fillStyle = isDark ? '#edf4fb' : near > 0.8 ? '#ffffff' : '#b9cadb';
        brush.beginPath();
        brush.ellipse(0, 0, size * (1 + 1.5 * near), size, 0, 0, Math.PI * 2);
        brush.fill();
      });
    }
    for (const flake of [0, 1]) {
      const along = (seconds * 0.3 + flake * 0.5) % 1;
      const height = 70 + 150 * along + flake * 60 + Math.sin(seconds * 3 + flake) * 12;
      object(brush, look, 'power/blizzard', mix(-60, SIDE + 60, along), height, 54 + 14 * flake, {
        turn: seconds * 1.6 + flake,
        alpha: wind * 0.95,
        strength: 0.4,
      });
    }
    if (wind <= 0) return;
    apart(brush, () => {
      brush.globalAlpha = wind * (isDark ? 0.26 : 0.36);
      pour(brush, 'fog', WHOLE, { seconds: seconds * 5, isDark, detail: 0.4 });
    });
  },
};

function drift(brush: Brush, { isDark }: Look, floor: number, settled: number): void {
  const snow = brush.createLinearGradient(0, floor - 8, 0, SIDE);
  snow.addColorStop(0, isDark ? 'rgb(160 180 204 / 0)' : 'rgb(255 255 255 / 0)');
  snow.addColorStop(
    0.3,
    isDark ? `rgb(170 190 212 / ${0.8 * settled})` : `rgb(255 255 255 / ${settled})`,
  );
  snow.addColorStop(1, isDark ? `rgb(120 142 168 / ${settled})` : `rgb(226 235 244 / ${settled})`);
  brush.fillStyle = snow;
  brush.beginPath();
  brush.moveTo(0, SIDE);
  for (let x = 0; x <= SIDE; x += 11) {
    brush.lineTo(
      x,
      floor + 6 - settled * (10 + 9 * Math.sin(x * 0.021 + 1) + 5 * Math.sin(x * 0.05)),
    );
  }
  brush.lineTo(SIDE, SIDE);
  brush.fill();
}

export const BOOST_DEMOS: Record<Boost, Demo> = {
  fever,
  reveal,
  shield,
  spotlight,
  counterattack,
  domino,
  mirror,
  theft,
  wildcard,
  blizzard,
  autoNotes,
};
