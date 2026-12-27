import type { Hazard } from '@sudoku/model';

import { pour } from '../glass';
import { clamp, easeIn, easeOut, mix, smooth, spring } from '../motion';
import { CELL, apart, type Brush } from '../strokes';
import {
  BURNING,
  CRACKS_AT,
  burningDigit,
  chainedBlock,
  crackedIce,
  crumbs,
  eraser,
  explosion,
  hangingBulb,
  litBomb,
  smudge,
  thrownDigit,
  tossedCoin,
} from '../things';
import type { Look } from '../look';
import { GIVEN, SIDE, block, colorIn, middle, type Demo } from './block';

const WHOLE = { x: 0, y: 0, width: SIDE, height: SIDE };

const FIRES: [cell: number, at: number][] = [
  [0, 0.3],
  [4, 1.6],
  [6, 2.9],
];

const burn: Demo = {
  length: 5.4,
  draw(brush, look, seconds) {
    const back = smooth(4.75, 5.3, seconds);
    block(brush, look, {
      alphaOf(cell) {
        const fire = FIRES.find(([one]) => one === cell);
        return fire && seconds >= fire[1] ? back : 1;
      },
    });
    for (const [cell, at] of FIRES) {
      const { x, y } = middle(cell);
      const mark = String(GIVEN[cell]);
      if (seconds < at + BURNING) {
        burningDigit(brush, look, mark, colorIn(look, cell), x, y, seconds - at);
      }
    }
  },
};

const fog: Demo = {
  length: 5.2,
  draw(brush, look, seconds) {
    block(brush, look);
    const amount = seconds < 3.6 ? easeOut(seconds / 1.7) : 1 - smooth(3.7, 5, seconds);
    if (amount <= 0.01) return;
    pour(brush, 'fog', WHOLE, {
      amount,
      seconds: seconds * 1.2 + 2,
      isDark: look.isDark,
      detail: 0.6,
    });
  },
};

const lock: Demo = {
  length: 4.6,
  draw(brush, look, seconds) {
    block(brush, look);
    chainedBlock(brush, look, seconds, clamp((seconds - 3.3) / 1.1));
  },
};

const FLICKERS = [
  [0.9, 1],
  [1.12, 1.17],
  [1.38, 4],
];

const blackout: Demo = {
  length: 4.8,
  draw(brush, look, seconds) {
    const isOff = FLICKERS.some(([from, to]) => seconds > from! && seconds < to!);
    const hint = seconds > 4 ? smooth(4, 4.3, seconds) : seconds < 1.4 ? 1 : 0;
    block(brush, isOff ? nightOf(look) : look, {
      lit: {
        4: { color: look.chosen, alpha: hint },
        5: { color: look.same, alpha: hint },
        7: { color: look.same, alpha: hint },
      },
    });
    const sway = Math.sin(seconds * 2.618) * 0.1;
    if (!isOff) roomLight(brush, look, CELL * 1.5 + Math.sin(sway) * 90);
    hangingBulb(brush, look, CELL * 1.5, -30, sway * -0.5, !isOff);
  },
};

const nightOf = (look: Look): Look => ({
  ...look,
  panel: look.isDark ? '#0e1217' : '#2c394b',
  ink: look.isDark ? '#7f8b9b' : '#a9b8ca',
  mine: look.isDark ? '#a98a62' : '#d0a872',
  line: look.isDark ? 'rgb(228 233 240 / 0.05)' : 'rgb(228 233 240 / 0.07)',
});

function roomLight(brush: Brush, { isDark }: Look, x: number): void {
  apart(brush, () => {
    brush.globalCompositeOperation = isDark ? 'screen' : 'multiply';
    const light = brush.createRadialGradient(x, 76, 20, x, 136, SIDE * 0.95);
    light.addColorStop(0, isDark ? 'rgb(150 104 52 / 0.7)' : 'rgb(255 222 166 / 0.95)');
    light.addColorStop(0.45, isDark ? 'rgb(96 64 30 / 0.35)' : 'rgb(255 236 206 / 0.75)');
    light.addColorStop(1, isDark ? 'rgb(20 14 8 / 0.1)' : 'rgb(226 214 202 / 0.8)');
    brush.fillStyle = light;
    brush.fillRect(0, 0, SIDE, SIDE);
  });
}

const FUSE = 3.25;
const HURT: [cell: number, way: readonly [number, number, number]][] = [
  [5, [46, 330, 5]],
  [7, [-150, 300, -6]],
];

const bomb: Demo = {
  length: 5.2,
  draw(brush, look, seconds) {
    const { x, y } = middle(8);
    const after = seconds - FUSE;
    const back = smooth(4.7, 5.15, seconds);
    const jolt = after > 0 && after < 0.5 ? Math.sin(after * 60) * 7 * (1 - after / 0.5) : 0;
    apart(brush, () => {
      brush.translate(jolt, jolt * 0.6);
      block(brush, look, {
        alphaOf: (cell) => (after >= 0 && HURT.some(([hurt]) => hurt === cell) ? back : 1),
      });
    });
    if (after < 0) {
      const count = Math.max(1, Math.ceil((-after / FUSE) * 5));
      litBomb(brush, look, x, y, { seconds, urgency: seconds / FUSE, count });
      return;
    }
    for (const [cell, way] of HURT) {
      const from = middle(cell);
      thrownDigit(brush, String(GIVEN[cell]), look.ink, from.x, from.y, after, way);
    }
    explosion(brush, look, x, y, after);
  },
};

const NOTES: [cell: number, marks: string, at: number][] = [
  [1, '3 7', 0.5],
  [3, '3 5', 1.6],
  [8, '5 7', 2.75],
];
const RUB = 0.85;

const amnesia: Demo = {
  length: 5,
  draw(brush, look, seconds) {
    block(brush, look);
    const back = smooth(4.4, 4.9, seconds);
    for (const [cell, marks, at] of NOTES) {
      const { x, y } = middle(cell);
      const rubbed = clamp((seconds - at) / RUB);
      if (rubbed < 1) {
        apart(brush, () => {
          brush.beginPath();
          brush.rect(x - 70, y - 40 + rubbed * 84, 140, 90);
          brush.clip();
          note(brush, look, marks, x, y, 1);
        });
        smudge(brush, look, x, y, 0.3 * rubbed);
      } else {
        note(brush, look, marks, x, y, back);
        smudge(brush, look, x, y, 0.3 * (1 - smooth(at + RUB, at + 1.9, seconds)));
      }
      if (rubbed > 0 && seconds < 4.4) crumbs(brush, x, y, seconds - at);
    }
    if (seconds < 4.3) {
      const { x, y, isRubbing } = eraserAt(seconds);
      eraser(brush, look, x, y, seconds, isRubbing);
    }
  },
};

function note(brush: Brush, look: Look, marks: string, x: number, y: number, alpha: number): void {
  if (alpha <= 0) return;
  apart(brush, () => {
    brush.globalAlpha = alpha;
    brush.font = "500 40px 'DM Sans Variable', sans-serif";
    brush.textAlign = 'center';
    brush.fillStyle = look.soft;
    brush.fillText(marks, x, y + 14);
  });
}

function eraserAt(seconds: number): { x: number; y: number; isRubbing: boolean } {
  const turn = NOTES.findIndex(([, , at]) => seconds < at + RUB);
  if (turn === -1) {
    const { x, y } = middle(NOTES.at(-1)![0]);
    const away = easeIn((seconds - 3.6) / 0.6);
    return { x: x + 200 * away, y: y + 26 + 120 * away, isRubbing: false };
  }
  const [cell, , at] = NOTES[turn]!;
  const { x, y } = middle(cell);
  const rubbed = (seconds - at) / RUB;
  if (rubbed >= 0) {
    return {
      x: x + Math.sin((seconds - at) * 22) * 40,
      y: y + mix(-26, 26, rubbed),
      isRubbing: true,
    };
  }
  const before = NOTES[turn - 1];
  const from = before ? middle(before[0]) : { x: SIDE + 110, y: -60 };
  const along = smooth(before ? before[2] + RUB : 0, at, seconds);
  return {
    x: mix(from.x, x, along),
    y: mix(from.y + (before ? 26 : 0), y - 26, along) - Math.sin(along * Math.PI) * 34,
    isRubbing: false,
  };
}

const SNAPS = [1.15, 1.9, 2.6];

const thinIce: Demo = {
  length: 4.8,
  draw(brush, look, seconds) {
    block(brush, look);
    const amount = seconds < 4 ? smooth(0, 0.7, seconds) : 1 - smooth(4, 4.7, seconds);
    const progress = SNAPS.reduce((reached, at, snap) => {
      const from = snap === 0 ? 0.18 : CRACKS_AT[snap - 1]!;
      return seconds > at
        ? mix(from, CRACKS_AT[snap === 2 ? 3 : snap]!, easeOut((seconds - at) * 5))
        : reached;
    }, 0);
    const isSnapping = SNAPS.some((at) => seconds > at && seconds < at + 0.16);
    const jolt = isSnapping ? Math.sin(seconds * 130) * 3.4 : 0;
    crackedIce(brush, look, { ...WHOLE, x: jolt, y: -jolt * 0.6 }, amount, progress);
  },
};

const debt: Demo = {
  length: 4.6,
  draw(brush, look, seconds) {
    const isPlaced = seconds > 0.25;
    const { x, y } = middle(1);
    block(brush, look, {
      lit: { 1: { color: look.chosen, alpha: isPlaced ? 1 - smooth(0.9, 1.6, seconds) : 0 } },
      added: isPlaced
        ? {
            1: {
              mark: 3,
              color: look.mine,
              scale: spring((seconds - 0.25) / 0.35),
              alpha: 1 - smooth(4.05, 4.5, seconds),
            },
          }
        : {},
    });
    if (seconds > 0.75) tossedCoin(brush, look, x, y, seconds - 0.75);
    for (let owed = 0; owed < 3; owed += 1) {
      brush.fillStyle = owed === 0 && seconds > 1.9 && seconds < 4.1 ? look.line : look.accent;
      brush.beginPath();
      brush.arc(SIDE / 2 + (owed - 1) * 24, SIDE - 13, 5.5, 0, 7);
      brush.fill();
    }
  },
};

export const HAZARD_DEMOS: Record<Hazard, Demo> = {
  burn,
  fog,
  lock,
  blackout,
  bomb,
  amnesia,
  thinIce,
  debt,
};
