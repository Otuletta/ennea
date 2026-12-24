export interface Score {
  total: number;
  digits: number;
  time: number;
  multiplier: number;
  climb: { taken: number; needed: number } | null;
}
