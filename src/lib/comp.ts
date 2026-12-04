import type { Comp, TeamComp } from './types';

export function parseComp(text: string): number[] {
  return text.split('-').map(Number);
}

export function compToCounts({ choice, custom }: TeamComp, drawn: string | null = null): number[] | null {
  if (choice === 'any') return null;
  if (choice === 'random') return drawn ? parseComp(drawn) : null;
  if (choice === 'custom') return custom;
  return parseComp(choice);
}

export function drawComp(presets: string[]): string | null {
  return presets.length > 0 ? presets[Math.floor(Math.random() * presets.length)] : null;
}

export function compFromCounts(counts: number[], roleNames: string[]): Comp {
  return Object.fromEntries(roleNames.map((role, i) => [role, counts[i] ?? 0]));
}
