import { BOOST_DEMOS } from './boosts';
import { HAZARD_DEMOS } from './hazards';

export type { Demo } from './block';

export const DEMOS = { ...HAZARD_DEMOS, ...BOOST_DEMOS };
