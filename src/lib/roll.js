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

// One random attempt at handing out roles and heroes to a team.
// Returns the picks (in the same order as `names`) and how many players
// missed their comp slot or got no hero at all.
function attemptTeamHeroes(names, roles, bans, comp, playerBans) {
  const slots = comp
    ? shuffle(Object.entries(comp).flatMap(([role, count]) => Array(count).fill(role)))
    : [];
  const taken = new Set();
  const picks = new Array(names.length);
  let misses = 0;

  // Players pick in a random order so nobody always gets first choice.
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

// Gives each player on one team a role and a hero from that role.
// - `comp` maps role -> how many players get it (e.g. { Vanguard: 2, Duelist: 2,
//   Strategist: 2 }), or is null for fully random roles. A team bigger than the
//   comp gives its extra players any role; a smaller team drops slots at random.
// - `bans` are off for everyone; `playerBans[name]` are off for that player only.
// - A hero is handed out once per team, the same as in the game.
// Personal bans can make one arrangement fail where another works (Ana can't play
// any Strategist, so someone else should take that slot), so this tries several
// random arrangements and keeps the first that fits everyone. If none does, it
// keeps the closest one, where a stuck player falls back to any role they can play.
function rollTeamHeroes(names, roles, bans, comp, playerBans) {
  let best = null;
  for (let attempt = 0; attempt < 200; attempt++) {
    const result = attemptTeamHeroes(names, roles, bans, comp, playerBans);
    if (result.misses === 0) return result.picks;
    if (!best || result.misses < best.misses) best = result;
  }
  return best ? best.picks : [];
}

// Rolls heroes for both teams, keeping the teams as they are.
// `comps` holds one comp per team (or null for that team's roles to be fully random).
export function rollHeroes(teams, roles, bans, comps, playerBans = {}) {
  return teams.map((names, i) => rollTeamHeroes(names, roles, bans, comps[i] ?? null, playerBans));
}
