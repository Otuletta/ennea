export function nearest<Side>(ranking: Side[], position: number, most: number): Side[] {
  if (ranking.length <= most) return ranking;
  const [leader, around] = [ranking.slice(0, 1), most - 1];
  const first = Math.max(1, position - Math.floor(around / 2));
  const start = Math.min(first, ranking.length - around);
  return [...leader, ...ranking.slice(start, start + around)];
}
