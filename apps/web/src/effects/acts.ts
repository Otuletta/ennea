import type { Boost, Hazard } from '@sudoku/model';

import type { Cue, Lost } from './cues';
import { pour } from './glass';
import type { Look } from './look';
import { clamp, easeIn, easeOut, mix, scatter, smooth, spring, wobble } from './motion';
import { framesOf } from './pictures';
import { CELL, apart, object, puff, rings, sparks, turning, twinkles, type Brush } from './strokes';
import type { Point } from './swarm';
import { ARRIVING, paceOf } from './writing';
import {
  BURNING,
  DOUBLING,
  FALLING,
  TOSS,
  burningDigit,
  crumbs,
  dominoes,
  doubled,
  eraser,
  explosion,
  guard,
  magnifier,
  pencil,
  smudge,
  thrownDigit,
  tossedCoin,
  turningCard,
} from './things';

export interface Act {
  lasts: number;
  draw(brush: Brush, look: Look, seconds: number): void;
}

export const SHOT = 0.95;

const NOTE = 0.28 * CELL;
const RUB = 0.24;

type Setting = { at: (cell: number) => Point; center: Point };

export const burnt = (mark: string, color: string, { x, y }: Point): Act => ({
  lasts: BURNING,
  draw: (brush, look, seconds) => burningDigit(brush, look, mark, color, x, y, seconds),
});

export function exploded(cell: number, lost: Lost[], { at }: Setting): Act {
  const { x, y } = at(cell);
  const thrown = lost.flatMap(({ cell: from, marks }, index) =>
    marks.map((mark, order) => {
      const seed = from + index * 5 + order;
      const way = [
        (scatter(seed) - 0.5) * 380,
        260 + 160 * scatter(seed + 3),
        (scatter(seed + 7) - 0.5) * 14,
      ] as const;
      return { mark, from: at(from), way };
    }),
  );
  return {
    lasts: 1.4,
    draw(brush, look, seconds) {
      for (const { mark, from, way } of thrown) {
        thrownDigit(brush, mark, look.mine, from.x, from.y, seconds, way);
      }
      explosion(brush, look, x, y, seconds);
    },
  };
}

export function forgotten(lost: Lost[], { at }: Setting): Act {
  const lasts = lost.length * RUB + 1.9;
  const middles = lost.map(({ cell }) => at(cell));
  return {
    lasts,
    draw(brush, look, seconds) {
      lost.forEach(({ marks }, index) => {
        const { x, y } = middles[index]!;
        const since = seconds - 0.3 - index * RUB;
        if (since < RUB) notes(brush, look, marks, x, y, clamp(since / RUB));
        else smudge(brush, look, x, y, 0.3 * (1 - smooth(RUB, RUB + 1, since)));
        if (since > 0) crumbs(brush, x, y, since, 8);
      });
      const along = (seconds - 0.3) / RUB;
      const last = middles.length - 1;
      const from = middles[clamp(Math.floor(along), 0, last)]!;
      const to = middles[clamp(Math.floor(along) + 1, 0, last)]!;
      const step = smooth(0.6, 1, along - Math.floor(along));
      const away = easeIn((along - last - 1) / 2);
      if (away >= 1) return;
      const isRubbing = along > 0 && along < last + 1;
      const x = mix(from.x, to.x, step) + (isRubbing ? Math.sin(seconds * 26) * 34 : 0);
      const arriving = 1 - easeOut(seconds / 0.3);
      eraser(
        brush,
        look,
        x + 260 * away + 200 * arriving,
        mix(from.y, to.y, step) + 200 * away - 120 * arriving,
        seconds,
        isRubbing,
      );
    },
  };
}

export function written(cells: number[], { at }: Setting): Act {
  const pace = paceOf(cells.length);
  const last = cells.length - 1;
  const lasts = ARRIVING + cells.length * pace + 0.5;
  const middles = cells.map(at);
  return {
    lasts,
    draw(brush, look, seconds) {
      const along = (seconds - ARRIVING) / pace;
      const from = middles[clamp(Math.floor(along), 0, last)]!;
      const to = middles[clamp(Math.floor(along) + 1, 0, last)]!;
      const step = clamp(along - Math.floor(along));
      const isWriting = along > 0 && along < last + 1;
      const arriving = 1 - easeOut(seconds / ARRIVING);
      const away = easeIn((seconds - lasts + 0.5) / 0.5);
      const x = mix(from.x, to.x, isWriting ? step : 0) + 240 * (arriving + away);
      const y = mix(from.y, to.y, isWriting ? step : 0) - 170 * (arriving + away);
      pencil(brush, look, x, y, seconds, { alpha: 1 - Math.max(arriving, away), isWriting });
    },
  };
}

function notes(
  brush: Brush,
  look: Look,
  marks: string[],
  x: number,
  y: number,
  rubbed: number,
): void {
  apart(brush, () => {
    brush.globalAlpha *= 0.86 * (1 - rubbed);
    brush.font = "38px 'DM Sans Variable', sans-serif";
    brush.textAlign = 'center';
    brush.textBaseline = 'middle';
    brush.fillStyle = look.soft;
    for (const mark of marks) {
      const place = Number(mark) - 1;
      brush.fillText(mark, x + ((place % 3) - 1) * NOTE, y + (Math.floor(place / 3) - 1) * NOTE);
    }
  });
}

const revealed = ({ x, y }: Point, { center }: Setting): Act => ({
  lasts: 1.9,
  draw(brush, look, seconds) {
    const come = smooth(0, 0.5, seconds);
    const go = easeIn((seconds - 1.2) / 0.7);
    const side = x > center.x ? -1 : 1;
    magnifier(
      brush,
      look,
      x + side * (1 - come) * CELL * 2 + go * side * CELL * 2,
      y + (1 - come) * CELL * 2 + go * CELL * 2.4,
      come * (1 - go),
    );
  },
});

const played = (mark: string, { x, y }: Point): Act => ({
  lasts: 1.7,
  draw(brush, look, seconds) {
    const settled = smooth(0.55, 1.15, seconds);
    turningCard(brush, look, mark, x, y - (1 - settled) * CELL * 0.6, mix(300, 150, settled), {
      flip: smooth(0.3, 0.95, seconds),
      alpha: smooth(0, 0.2, seconds) * (1 - smooth(1.25, 1.7, seconds)),
      turn: -0.1 * (1 - settled),
    });
  },
});

const claimed = ({ x, y }: Point): Act => ({
  lasts: 1.5,
  draw(brush, look, seconds) {
    rings(brush, x, y, { seconds, from: 70, by: 110, color: look.accent, width: 5 });
    apart(brush, () => {
      const alpha = 1 - smooth(0.7, 1.5, seconds);
      twinkles(brush, x, y, seconds, { count: 12, alpha, spread: 210 });
    });
    if (seconds < 0.5) sparks(brush, x, y, { count: 16, seconds, speed: 130, seed: 5 });
  },
});

const defused = ({ x, y }: Point): Act => ({
  lasts: 1.2,
  draw(brush, look, seconds) {
    object(brush, look, 'bomb', x + 2, y + 2, 130, {
      alpha: 1 - smooth(0.1, 0.6, seconds),
      scale: 1 - 0.2 * smooth(0, 0.6, seconds),
      strength: 0.5,
    });
    puff(brush, look, x - 14, y - 60 - 60 * easeOut(seconds), 26 + 40 * easeOut(seconds), {
      seconds,
      seed: 2,
      alpha: 1 - smooth(0.3, 1.2, seconds),
    });
  },
});

const SHOWN: readonly Boost[] = ['fever', 'shield', 'mirror', 'domino', 'theft'];

function used(power: Boost, { center: { x, y } }: Setting): Act | null {
  if (power === 'counterattack') return shot(x, y);
  if (!SHOWN.includes(power)) return null;
  return {
    lasts: 1.3,
    draw(brush, look, seconds) {
      rings(brush, x, y, { seconds: seconds * 1.1, from: 110, by: 190, color: look.accent });
      object(brush, look, `power/${power}` as const, x, y, 280, {
        scale: spring(seconds / 0.45),
        alpha: 1 - smooth(0.8, 1.3, seconds),
        blur: 24,
        down: 18,
      });
    },
  };
}

const shot = (x: number, y: number): Act => ({
  lasts: 1.7,
  draw(brush, look, seconds) {
    const fired = seconds - SHOT;
    const pull = fired < 0 ? smooth(0.25, 0.85, seconds) : Math.max(0, 1 - fired * 9);
    const last = framesOf('sling') - 1;
    turning(brush, look, 'sling', Math.round(pull * last) / last, x, y + CELL * 0.4, 520, {
      turn: wobble(fired, 0.5, 40) * 0.05 - 0.04 * pull,
      scale: spring(seconds / 0.4),
      alpha: 1 - smooth(1.3, 1.7, seconds),
    });
  },
});

export function flight(
  power: Boost | Hazard,
  from: Point,
  to: Point,
  reach: number,
  size: number,
): Act {
  return {
    lasts: 0.95,
    draw(brush, look, seconds) {
      const along = smooth(0, 0.72, seconds);
      const landed = seconds - 0.72;
      if (landed > 0) {
        const color = look.accent;
        rings(brush, to.x, to.y, { seconds: landed * 3, from: size * 0.3, by: size * 0.6, color });
      }
      object(
        brush,
        look,
        `power/${power}` as const,
        mix(from.x, to.x, along),
        mix(from.y, to.y, along) - Math.sin(along * Math.PI) * reach,
        size,
        {
          turn: Math.sin(along * Math.PI) * 0.35 * Math.sign(to.x - from.x || 1),
          alpha: smooth(0, 0.12, seconds) * (1 - smooth(0.74, 0.95, seconds)),
          scale: mix(1, 0.7, along),
          down: 14,
        },
      );
    },
  };
}

const blocked = (by: 'shield' | 'mirror', { center: { x, y } }: Setting): Act => ({
  lasts: 1.7,
  draw(brush, look, seconds) {
    guard(brush, look, by, x, y, { seconds, hit: 0.45, leaving: smooth(1.15, 1.7, seconds) });
  },
});

export const GALE = 1.7;

export const mist = (width: number, height: number): Act => ({
  lasts: GALE + 0.6,
  draw(brush, { isDark }, seconds) {
    brush.globalAlpha =
      0.42 * smooth(0, 0.4, seconds) * (1 - smooth(GALE - 0.3, GALE + 0.6, seconds));
    const settings = { seconds: seconds * 6, isDark, detail: 0.2 };
    pour(brush, 'fog', { x: 0, y: 0, width, height }, settings);
  },
});

const toppled = (from: Point, to: Point): Act => ({
  lasts: 2.9,
  draw: (brush, look, seconds) => dominoes(brush, look, from, to, ((seconds - 0.45) / 1) * FALLING),
});

export function actsFor(cue: Cue, setting: Setting): Act[] {
  const { at } = setting;
  switch (cue.kind) {
    case 'explode':
      return [exploded(cue.cell, cue.lost, setting)];
    case 'forget':
      return cue.lost.length > 0 ? [forgotten(cue.lost, setting)] : [];
    case 'write':
      return [written(cue.cells, setting)];
    case 'toll': {
      const { x, y } = at(cue.cell);
      return [{ lasts: TOSS, draw: (brush, look, now) => tossedCoin(brush, look, x, y, now) }];
    }
    case 'double': {
      const { x, y } = at(cue.cell);
      return [{ lasts: DOUBLING, draw: (brush, look, now) => doubled(brush, look, x, y, now) }];
    }
    case 'reveal':
      return [revealed(at(cue.cell), setting)];
    case 'wildcard':
      return [played(cue.mark, at(cue.cell))];
    case 'gold':
      return [claimed(at(cue.cell))];
    case 'defuse':
      return [defused(at(cue.cell))];
    case 'topple':
      return [toppled(at(cue.from), at(cue.cell))];
    case 'block':
      return [blocked(cue.by, setting)];
    case 'use': {
      const act = used(cue.power, setting);
      return act ? [act] : [];
    }
    default:
      return [];
  }
}
