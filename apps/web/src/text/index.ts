import type { Language } from '@sudoku/model';

import * as en from './en';
import * as es from './es';
import { language } from './language.svelte';

export { clock, duration, timeOf } from './formats';
export type { Description, Purpose } from './shapes';
export { stageOf } from './stages';

type Texts = typeof es;

const TEXTS: Record<Language, Texts> = { es, en };

const spoken = () => TEXTS[language.current];

function translated<Text extends object>(choose: (texts: Texts) => Text): Text {
  return new Proxy(choose(es), { get: (_, key) => Reflect.get(choose(spoken()), key) });
}

export const text = translated(({ text }) => text);
export const LEVELS = translated(({ LEVELS }) => LEVELS);
export const LEVEL_DETAILS = translated(({ LEVEL_DETAILS }) => LEVEL_DETAILS);
export const MODES = translated(({ MODES }) => MODES);
export const MODE_DETAILS = translated(({ MODE_DETAILS }) => MODE_DETAILS);
export const REACTIONS = translated(({ REACTIONS }) => REACTIONS);
export const REPORTS = translated(({ REPORTS }) => REPORTS);
export const WAYS = translated(({ WAYS }) => WAYS);
export const COPY_LABELS = translated(({ COPY_LABELS }) => COPY_LABELS);
export const HAZARDS = translated(({ HAZARDS }) => HAZARDS);
export const BOOSTS = translated(({ BOOSTS }) => BOOSTS);
export const AILMENTS = translated(({ AILMENTS }) => AILMENTS);
export const RESCUE = translated(({ RESCUE }) => RESCUE);
export const PRIVACY = translated(({ PRIVACY }) => PRIVACY);
export const challengeText = translated(({ challengeText }) => challengeText);
export const courseText = translated(({ courseText }) => courseText);
export const dailyText = translated(({ dailyText }) => dailyText);
export const powersText = translated(({ powersText }) => powersText);
export const rulesText = translated(({ rulesText }) => rulesText);
export const weekText = translated(({ weekText }) => weekText);

export const list: Texts['list'] = (items) => spoken().list(items);
export const numeral: Texts['numeral'] = (value) => spoken().numeral(value);
export const codeProblem: Texts['codeProblem'] = (failure) => spoken().codeProblem(failure);
export const dailyResult: Texts['dailyResult'] = (game) => spoken().dailyResult(game);
export const explain: Texts['explain'] = (hint) => spoken().explain(hint);
export const techniqueName: Texts['techniqueName'] = (technique) =>
  spoken().techniqueName(technique);
