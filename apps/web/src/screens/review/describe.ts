import type { Moment } from '../../replay/moments';
import type { Solved } from '../../replay/track';
import { duration, techniqueName, text, timeOf } from '../../text';

export interface MomentText {
  title: string;
  detail: string;
  time: string;
}

export function describeMoment(
  moment: Moment,
  authorOf: (solve: Solved) => string = () => '',
): MomentText {
  const time = timeOf(moment.at);
  if (moment.kind === 'stall') {
    const { missed, lasted } = moment.stall;
    return {
      title: text.stalled(duration(lasted)),
      detail: techniqueName(missed.technique),
      time,
    };
  }
  const { solve } = moment;
  const technique = solve.award ? techniqueName(solve.award.technique) : '';
  const move = solve.award ? text.move(solve.award, authorOf(solve)) : authorOf(solve);
  if (moment.kind === 'turn') return { title: text.turningPoint, detail: move, time };
  return { title: technique, detail: move, time };
}
