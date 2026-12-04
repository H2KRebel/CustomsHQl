export function slug(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function heroIconPath(gameId: string, hero: string): string {
  return `/icons/${gameId}/heroes/${slug(hero)}.webp`;
}

export function roleIconPath(gameId: string, role: string): string {
  return `/icons/${gameId}/roles/${slug(role)}.png`;
}
