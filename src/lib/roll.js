function pick(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function rollTeams(players, assignments) {
  const teams = [[], []];
  const unlocked = [];

  for (const name of players) {
    const team = assignments[name];
    if (team === 1 || team === 2) teams[team - 1].push(name);
    else unlocked.push(name);
  }

  for (const name of shuffle(unlocked)) {
    teams[teams[0].length <= teams[1].length ? 0 : 1].push(name);
  }

  return teams.map(shuffle);
}

function attemptTeamHeroes(names, roles, bans, comp, playerBans) {
  const slots = comp
    ? shuffle(Object.entries(comp).flatMap(([role, count]) => Array(count).fill(role)))
    : [];
  const taken = new Set();
  const picks = new Array(names.length);
  let misses = 0;

  for (const index of shuffle(names.map((_, i) => i))) {
    const name = names[index];
    const blocked = new Set([...bans, ...(playerBans[name] ?? [])]);
    const openHeroes = (role) => roles[role].filter((hero) => !taken.has(hero) && !blocked.has(hero));

    let role = slots[index] ?? null;
    let heroes = role ? openHeroes(role) : [];

    if (heroes.length === 0) {
      if (role) misses++;
      const openRoles = Object.keys(roles)
        .map((r) => [r, openHeroes(r)])
        .filter(([, list]) => list.length > 0);
      if (openRoles.length === 0) {
        misses++;
        picks[index] = { name, role: null, hero: null };
        continue;
      }
      [role, heroes] = pick(openRoles);
    }

    const hero = pick(heroes);
    taken.add(hero);
    picks[index] = { name, role, hero };
  }

  return { picks, misses };
}

function rollTeamHeroes(names, roles, bans, comp, playerBans) {
  let best = null;
  for (let attempt = 0; attempt < 200; attempt++) {
    const result = attemptTeamHeroes(names, roles, bans, comp, playerBans);
    if (result.misses === 0) return result.picks;
    if (!best || result.misses < best.misses) best = result;
  }
  return best ? best.picks : [];
}

export function rollPlayerHero(team, name, roles, bans, comp, playerBans = {}) {
  const current = team.find((player) => player.name === name);
  const teammates = team.filter((player) => player.name !== name);
  const taken = new Set(teammates.map((player) => player.hero).filter(Boolean));
  const blocked = new Set([...bans, ...(playerBans[name] ?? [])]);
  const choices = (roleList) =>
    roleList
      .map((role) => [role, roles[role].filter((hero) => !taken.has(hero) && !blocked.has(hero) && hero !== current?.hero)])
      .filter(([, heroes]) => heroes.length > 0);

  const allRoles = Object.keys(roles);
  let allowedRoles = allRoles;
  if (comp) {
    const openSlots = allRoles.filter(
      (role) => (comp[role] ?? 0) > teammates.filter((player) => player.role === role).length,
    );
    if (openSlots.length > 0) allowedRoles = openSlots;
  }

  let options = choices(allowedRoles);
  if (options.length === 0) {
    if (current?.hero && !blocked.has(current.hero)) return { pick: { ...current }, changed: false };
    options = choices(allRoles);
    if (options.length === 0) return { pick: { name, role: null, hero: null }, changed: !!current?.hero };
  }

  const [role, heroes] = pick(options);
  return { pick: { name, role, hero: pick(heroes) }, changed: true };
}

export function rollHeroes(teams, roles, bans, comps, playerBans = {}) {
  return teams.map((names, i) => rollTeamHeroes(names, roles, bans, comps[i] ?? null, playerBans));
}
