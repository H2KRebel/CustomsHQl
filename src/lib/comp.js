// A comp is written as counts in role order, e.g. "3-1-2" -> [3, 1, 2].
export function parseComp(text) {
  return text.split('-').map(Number);
}

// A team's comp setting -> its counts, or null when roles are fully random.
export function compToCounts({ choice, custom }) {
  if (choice === 'any') return null;
  if (choice === 'custom') return custom;
  return parseComp(choice);
}

// [3, 1, 2] + ['Vanguard', 'Duelist', 'Strategist'] -> { Vanguard: 3, Duelist: 1, Strategist: 2 }
export function compFromCounts(counts, roleNames) {
  return Object.fromEntries(roleNames.map((role, i) => [role, counts[i] ?? 0]));
}
