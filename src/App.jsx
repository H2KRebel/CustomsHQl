import { useLayoutEffect, useState } from 'react';
import { GAMES } from './data/heroes.js';
import { rollHeroes, rollPlayerHero, rollTeams } from './lib/roll.js';
import { compFromCounts, compToCounts, drawComp, parseComp } from './lib/comp.js';
import { useLocalStorage } from './lib/useLocalStorage.js';
import Players from './components/Players.jsx';
import Bans from './components/Bans.jsx';
import Teams from './components/Teams.jsx';

const GAME_IDS = Object.keys(GAMES);
const DEFAULT_TEAM_NAMES = ['Team 1', 'Team 2'];
const DEFAULT_UNIT = { one: 'hero', many: 'heroes' };

function readComp(saved, game) {
  const roleNames = Object.keys(game.roles);
  const presets = game.compPresets ?? [];
  const teamSize = game.teamSize ?? 6;
  const choice =
    ['any', 'random', 'custom'].includes(saved?.choice) || presets.includes(saved?.choice)
      ? saved.choice
      : 'any';
  const fallback = presets[0] ? parseComp(presets[0]) : roleNames.map(() => 0);
  const custom = saved?.custom;
  const fits =
    Array.isArray(custom) &&
    custom.length === roleNames.length &&
    custom.reduce((sum, count) => sum + count, 0) <= teamSize;
  return { choice, custom: fits ? custom : fallback };
}

export default function App() {
  const [savedGame, setGame] = useLocalStorage('customshq.game', GAME_IDS[0]);
  const gameId = GAMES[savedGame] ? savedGame : GAME_IDS[0];

  useLayoutEffect(() => {
    document.documentElement.dataset.game = gameId;
  }, [gameId]);

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <h1 className="brand">
            <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
              <rect width="32" height="32" rx="7" className="brand-mark-bg" />
              <path d="M6.5 24 13 8h4.5L11 24Z" className="brand-mark-1" />
              <path d="M14.5 24 21 8h4.5L19 24Z" className="brand-mark-2" />
            </svg>
            <span>
              Customs<span className="brand-suffix">HQ</span>
            </span>
          </h1>
          <div className="game-switch" role="group" aria-label="Game">
            {GAME_IDS.map((id) => (
              <button
                key={id}
                type="button"
                className="game-option"
                aria-pressed={id === gameId}
                onClick={() => setGame(id)}
              >
                {GAMES[id].name}
              </button>
            ))}
          </div>
        </div>
      </header>

      <Game key={gameId} gameId={gameId} />
    </div>
  );
}

function Game({ gameId }) {
  const game = GAMES[gameId];
  const roleNames = Object.keys(game.roles);
  const compsEnabled = game.comps !== false;
  const compPresets = compsEnabled ? (game.compPresets ?? []) : [];
  const TEAM_SIZE = game.teamSize ?? 6;
  const unit = game.unit ?? DEFAULT_UNIT;

  const [players, setPlayers] = useLocalStorage('customshq.players', []);
  const [assignments, setAssignments] = useLocalStorage('customshq.assignments', {});
  const [bans, setBans] = useLocalStorage(`customshq.bans.${gameId}`, []);
  const [roll, setRoll] = useLocalStorage(`customshq.roll.${gameId}`, null);
  const [savedNames, setTeamNames] = useLocalStorage('customshq.teamNames', DEFAULT_TEAM_NAMES);
  const [savedComps, setTeamComps] = useLocalStorage(`customshq.teamComps.${gameId}`, []);
  const [playerBans, setPlayerBans] = useLocalStorage(`customshq.playerBans.${gameId}`, {});
  const [bansOpen, setBansOpen] = useLocalStorage('customshq.bansOpen', false);
  const [rollNote, setRollNote] = useState('');

  const rawTeamNames = DEFAULT_TEAM_NAMES.map((_, i) => savedNames[i] ?? '');
  const teamNames = rawTeamNames.map((name, i) => name.trim() || DEFAULT_TEAM_NAMES[i]);
  const teamComps = DEFAULT_TEAM_NAMES.map((_, i) =>
    compsEnabled ? readComp(savedComps[i], game) : { choice: 'any', custom: [] },
  );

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

  function changeCustomComp(teamIndex, roleIndex, delta) {
    const { custom } = teamComps[teamIndex];
    const total = custom.reduce((sum, count) => sum + count, 0);
    if (delta > 0 && total >= TEAM_SIZE) return;
    updateComp(teamIndex, {
      custom: custom.map((count, i) => (i === roleIndex ? Math.max(0, count + delta) : count)),
    });
  }

  function compFor(teamIndex, drawn) {
    const counts = compToCounts(teamComps[teamIndex], drawn);
    return counts && compFromCounts(counts, roleNames);
  }

  function drawComps() {
    return teamComps.map((comp) => (comp.choice === 'random' ? drawComp(compPresets) : null));
  }

  function handleRollTeams() {
    if (playerErrors.length > 0) return;
    const teams = rollTeams(players, assignments).map((names) =>
      names.map((name) => ({ name, role: null, hero: null, rolled: false })),
    );
    setRollNote('');
    setRoll({ id: Date.now(), teams });
  }

  function handleRollHeroes() {
    const names = roll.teams.map((team) =>
      team.map((player) => player.name).filter((name) => players.includes(name)),
    );
    const drawnComps = drawComps();
    const comps = drawnComps.map((drawn, i) => compFor(i, drawn));
    const rollId = Date.now();
    const teams = rollHeroes(names, game.roles, bans, comps, playerBans).map((team) =>
      team.map((pick) => ({ ...pick, rolled: true, rollId })),
    );
    setRollNote('');
    setRoll({ ...roll, teams, drawnComps });
  }

  function handleRollPlayer(teamIndex, name) {
    const drawnComps = [...(roll.drawnComps ?? [null, null])];
    if (teamComps[teamIndex].choice === 'random' && !drawnComps[teamIndex]) {
      drawnComps[teamIndex] = drawComp(compPresets);
    }
    const { pick, changed } = rollPlayerHero(
      roll.teams[teamIndex],
      name,
      game.roles,
      bans,
      compFor(teamIndex, drawnComps[teamIndex]),
      playerBans,
    );
    if (changed) setRollNote('');
    else if (pick.hero) {
      setRollNote(
        `No other ${unit.one} fits ${name}'s slot in ${teamNames[teamIndex]}'s comp and bans, so ${name} keeps ${pick.hero}.`,
      );
    } else {
      setRollNote(`No ${unit.one} is left for ${name} after bans.`);
    }
    if (!changed) return;
    setRoll({
      ...roll,
      drawnComps,
      teams: roll.teams.map((team, i) =>
        i === teamIndex
          ? team.map((player) => (player.name === name ? { ...pick, rolled: true, rollId: Date.now() } : player))
          : team,
      ),
    });
  }

  return (
    <main className="layout">
      <Bans
        roles={game.roles}
        bans={bans}
        unit={unit}
        open={bansOpen}
        onToggleOpen={() => setBansOpen(!bansOpen)}
        onToggle={toggleBan}
        onClear={() => setBans([])}
      />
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
        unit={unit}
        playerBans={playerBans}
        onTogglePlayerBan={togglePlayerBan}
        onClearPlayerBans={clearPlayerBans}
      />
      <Teams
        roll={roll}
        compsEnabled={compsEnabled}
        players={players}
        roleNames={roleNames}
        compPresets={compPresets}
        teamSize={TEAM_SIZE}
        teamNames={teamNames}
        rawTeamNames={rawTeamNames}
        teamComps={teamComps}
        unit={unit}
        blocked={playerErrors.length > 0}
        onRename={renameTeam}
        onChooseComp={(teamIndex, choice) => updateComp(teamIndex, { choice })}
        onCustomCompChange={changeCustomComp}
        onRollTeams={handleRollTeams}
        onRollHeroes={handleRollHeroes}
        onRollPlayer={handleRollPlayer}
        rollNote={rollNote}
      />
    </main>
  );
}
