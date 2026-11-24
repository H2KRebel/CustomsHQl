import { GAMES } from './data/heroes.js';
import { rollHeroes, rollTeams } from './lib/roll.js';
import { compFromCounts, compToCounts } from './lib/comp.js';
import { useLocalStorage } from './lib/useLocalStorage.js';
import Players from './components/Players.jsx';
import Bans from './components/Bans.jsx';
import Teams from './components/Teams.jsx';

const GAME_ID = 'marvel-rivals';
const game = GAMES[GAME_ID];
const roleNames = Object.keys(game.roles);
const compPresets = game.compPresets ?? [];
const TEAM_SIZE = game.teamSize ?? 6;
const DEFAULT_TEAM_NAMES = ['Team 1', 'Team 2'];

// A team's comp: `choice` is 'any', 'custom' or a preset like '2-2-2';
// `custom` holds the counts used when choice is 'custom'.
function readComp(saved) {
  const choice =
    saved?.choice === 'any' || saved?.choice === 'custom' || compPresets.includes(saved?.choice)
      ? saved.choice
      : 'any';
  const custom = roleNames.map((_, i) => saved?.custom?.[i] ?? 2);
  return { choice, custom };
}

export default function App() {
  const [players, setPlayers] = useLocalStorage('customshq.players', []);
  // Player name -> 1 or 2. Anyone not listed goes on a random team.
  const [assignments, setAssignments] = useLocalStorage('customshq.assignments', {});
  const [bans, setBans] = useLocalStorage(`customshq.bans.${GAME_ID}`, []);
  const [roll, setRoll] = useLocalStorage(`customshq.roll.${GAME_ID}`, null);
  const [savedNames, setTeamNames] = useLocalStorage('customshq.teamNames', DEFAULT_TEAM_NAMES);
  const [savedComps, setTeamComps] = useLocalStorage(`customshq.teamComps.${GAME_ID}`, []);
  // Player name -> heroes only that player can't roll. Global `bans` still apply to everyone.
  const [playerBans, setPlayerBans] = useLocalStorage(`customshq.playerBans.${GAME_ID}`, {});

  // What's typed in each name box, and the name shown everywhere else (blank falls back to "Team 1").
  const rawTeamNames = DEFAULT_TEAM_NAMES.map((_, i) => savedNames[i] ?? '');
  const teamNames = rawTeamNames.map((name, i) => name.trim() || DEFAULT_TEAM_NAMES[i]);
  const teamComps = DEFAULT_TEAM_NAMES.map((_, i) => readComp(savedComps[i]));

  // Problems that would put more than TEAM_SIZE players on a team. Rolling teams is blocked until fixed.
  const playerErrors = [];
  if (players.length > TEAM_SIZE * 2) {
    const extra = players.length - TEAM_SIZE * 2;
    playerErrors.push(
      `${players.length} players added, but two teams of ${TEAM_SIZE} only fit ${TEAM_SIZE * 2}. Remove ${extra} to roll teams.`,
    );
  }
  [1, 2].forEach((team, i) => {
    const locked = players.filter((player) => assignments[player] === team).length;
    if (locked > TEAM_SIZE) {
      playerErrors.push(
        `${teamNames[i]} has ${locked} players locked, but a team can have at most ${TEAM_SIZE}. Move ${locked - TEAM_SIZE} to Random or the other team.`,
      );
    }
  });

  function addPlayers(names) {
    setPlayers((current) => [...current, ...names]);
  }

  function assignTeam(name, team) {
    setAssignments((current) => {
      const next = { ...current };
      if (team) next[name] = team;
      else delete next[name];
      return next;
    });
  }

  function removePlayer(name) {
    setPlayers((current) => current.filter((player) => player !== name));
    assignTeam(name, null);
    clearPlayerBans(name);
  }

  function togglePlayerBan(name, hero) {
    setPlayerBans((current) => {
      const list = current[name] ?? [];
      const next = list.includes(hero) ? list.filter((banned) => banned !== hero) : [...list, hero];
      return { ...current, [name]: next };
    });
  }

  function clearPlayerBans(name) {
    setPlayerBans((current) => {
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  function toggleBan(hero) {
    setBans((current) =>
      current.includes(hero) ? current.filter((banned) => banned !== hero) : [...current, hero],
    );
  }

  function renameTeam(index, name) {
    setTeamNames(rawTeamNames.map((current, i) => (i === index ? name : current)));
  }

  function updateComp(index, change) {
    setTeamComps(teamComps.map((comp, i) => (i === index ? { ...comp, ...change } : comp)));
  }

  // Custom comps can't add up to more than a full team.
  function changeCustomComp(teamIndex, roleIndex, delta) {
    const { custom } = teamComps[teamIndex];
    const total = custom.reduce((sum, count) => sum + count, 0);
    if (delta > 0 && total >= TEAM_SIZE) return;
    updateComp(teamIndex, {
      custom: custom.map((count, i) => (i === roleIndex ? Math.max(0, count + delta) : count)),
    });
  }

  // New teams clear the heroes; roll heroes afterwards.
  function handleRollTeams() {
    if (playerErrors.length > 0) return;
    const teams = rollTeams(players, assignments).map((names) =>
      names.map((name) => ({ name, role: null, hero: null })),
    );
    setRoll({ id: Date.now(), heroesId: null, teams });
  }

  // Keeps the current teams and rolls new roles and heroes, following each team's comp.
  // Players removed since the teams were rolled are left out.
  function handleRollHeroes() {
    const names = roll.teams.map((team) =>
      team.map((player) => player.name).filter((name) => players.includes(name)),
    );
    const comps = teamComps.map((comp) => {
      const counts = compToCounts(comp);
      return counts && compFromCounts(counts, roleNames);
    });
    setRoll({ ...roll, heroesId: Date.now(), teams: rollHeroes(names, game.roles, bans, comps, playerBans) });
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <h1 className="brand">
            <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
              <rect width="32" height="32" rx="8" />
              <circle cx="10" cy="10" r="2.6" />
              <circle cx="22" cy="10" r="2.6" />
              <circle cx="16" cy="16" r="2.6" />
              <circle cx="10" cy="22" r="2.6" />
              <circle cx="22" cy="22" r="2.6" />
            </svg>
            <span>
              Customs<span className="brand-suffix">HQ</span>
            </span>
          </h1>
          <span className="game-tag">{game.name}</span>
        </div>
      </header>

      <main className="layout">
        <Players
          players={players}
          assignments={assignments}
          teamNames={teamNames}
          errors={playerErrors}
          onAdd={addPlayers}
          onRemove={removePlayer}
          onAssign={assignTeam}
          onResetTeams={() => setAssignments({})}
          roles={game.roles}
          bans={bans}
          playerBans={playerBans}
          onTogglePlayerBan={togglePlayerBan}
          onClearPlayerBans={clearPlayerBans}
        />
        <Teams
          roll={roll}
          players={players}
          roleNames={roleNames}
          compPresets={compPresets}
          teamSize={TEAM_SIZE}
          teamNames={teamNames}
          rawTeamNames={rawTeamNames}
          teamComps={teamComps}
          blocked={playerErrors.length > 0}
          onRename={renameTeam}
          onChooseComp={(teamIndex, choice) => updateComp(teamIndex, { choice })}
          onCustomCompChange={changeCustomComp}
          onRollTeams={handleRollTeams}
          onRollHeroes={handleRollHeroes}
        />
        <Bans roles={game.roles} bans={bans} onToggle={toggleBan} onClear={() => setBans([])} />
      </main>
    </div>
  );
}
