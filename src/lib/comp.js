export function parseComp(text) {
  return text.split('-').map(Number);
}

export function compToCounts({ choice, custom }, drawn = null) {
  if (choice === 'any') return null;
  if (choice === 'random') return drawn ? parseComp(drawn) : null;
  if (choice === 'custom') return custom;
  return parseComp(choice);
}

export function drawComp(presets) {
  return presets.length > 0 ? presets[Math.floor(Math.random() * presets.length)] : null;
}

export function compFromCounts(counts, roleNames) {
  return Object.fromEntries(roleNames.map((role, i) => [role, counts[i] ?? 0]));
}
