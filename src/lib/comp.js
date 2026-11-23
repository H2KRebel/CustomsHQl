// A comp is written as counts in role order, e.g. "3-1-2" -> [3, 1, 2].
export function parseComp(text) {
  return text.split('-').map(Number);
}

// [3, 1, 2] + ['Vanguard', 'Duelist', 'Strategist'] -> { Vanguard: 3, Duelist: 1, Strategist: 2 }
export function compFromCounts(counts, roleNames) {
  return Object.fromEntries(roleNames.map((role, i) => [role, counts[i] ?? 0]));
}
