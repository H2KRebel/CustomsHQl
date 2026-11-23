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

// Splits players into two teams of names. Players locked to a team
// (assignments[name] is 1 or 2) stay there; everyone else is shuffled onto
// whichever team is smaller, so the teams come out as even as the locks allow.
// On a tie, team 1 gets the extra player.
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

// Gives each player on one team a role and an unbanned hero from that role.
// `comp` maps role -> how many players get it (e.g. { Vanguard: 2, Duelist: 2,
// Strategist: 2 }), or is null for fully random roles.
// - A team bigger than the comp gives its extra players any role.
// - A team smaller than the comp drops slots at random.
// - A hero is handed out once per team, the same as in the game. If a role has
//   no heroes left (all banned or taken), that player falls back to any open role.
function rollTeamHeroes(names, roles, bans, comp) {
  const slots = comp
    ? shuffle(Object.entries(comp).flatMap(([role, count]) => Array(count).fill(role)))
    : [];
  const unavailable = new Set(bans);
  const openHeroes = (role) => roles[role].filter((hero) => !unavailable.has(hero));

  return names.map((name, index) => {
    let role = slots[index] ?? null;
    let heroes = role ? openHeroes(role) : [];

    if (heroes.length === 0) {
      const openRoles = Object.keys(roles)
        .map((r) => [r, openHeroes(r)])
        .filter(([, list]) => list.length > 0);
      if (openRoles.length === 0) return { name, role: null, hero: null };
      [role, heroes] = pick(openRoles);
    }

    const hero = pick(heroes);
    unavailable.add(hero);
    return { name, role, hero };
  });
}

// Rolls heroes for both teams, keeping the teams as they are.
// `comps` holds one comp per team (or null for that team's roles to be fully random).
export function rollHeroes(teams, roles, bans, comps) {
  return teams.map((names, i) => rollTeamHeroes(names, roles, bans, comps[i] ?? null));
}
