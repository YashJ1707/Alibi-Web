// The detective's report as terminal lines, for both ways of playing.
import type { PlayerView } from '../engine/view.ts';

export function reportLines({ how, report }: NonNullable<PlayerView['ending']>): string[] {
  return [
    "Detective's report",
    ...(how ? [`  Solved by ${how}`] : []),
    `  Questions to spare: ${report.questionsLeft} of ${report.questionsTotal}`,
    `  Wrong accusations: ${report.wrongAccusations}`,
    `  Key evidence found: ${report.keyFound} of ${report.keyTotal}`,
    ...(report.rank ? [`  Rank: ${report.rank}`] : []),
  ];
}
