import { useState } from 'react';
import { GAMES } from './data/heroes.js';
import { rollHeroes, rollPlayerHero, rollTeams } from './lib/roll.js';
import { compFromCounts, compToCounts, drawComp } from './lib/comp.js';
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

function readComp(saved) {
  const choice =
    ['any', 'random', 'custom'].includes(saved?.choice) || compPresets.includes(saved?.choice)
      ? saved.choice
      : 'any';
  const custom = roleNames.map((_, i) => saved?.custom?.[i] ?? 2);
  return { choice, custom };
}

export default function App() {
  const [players, setPlayers] = useLocalStorage('customshq.players', []);
  const [assignments, setAssignments] = useLocalStorage('customshq.assignments', {});
  const [bans, setBans] = useLocalStorage(`customshq.bans.${GAME_ID}`, []);
  const [roll, setRoll] = useLocalStorage(`customshq.roll.${GAME_ID}`, null);
  const [savedNames, setTeamNames] = useLocalStorage('customshq.teamNames', DEFAULT_TEAM_NAMES);
  const [savedComps, setTeamComps] = useLocalStorage(`customshq.teamComps.${GAME_ID}`, []);
  const [playerBans, setPlayerBans] = useLocalStorage(`customshq.playerBans.${GAME_ID}`, {});
  const [bansOpen, setBansOpen] = useLocalStorage('customshq.bansOpen', false);
  const [rollNote, setRollNote] = useState('');


  const rawTeamNames = DEFAULT_TEAM_NAMES.map((_, i) => savedNames[i] ?? '');
  const teamNames = rawTeamNames.map((name, i) => name.trim() || DEFAULT_TEAM_NAMES[i]);
  const teamComps = DEFAULT_TEAM_NAMES.map((_, i) => readComp(savedComps[i]));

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
      setRollNote(`No other hero fits ${name}'s slot in ${teamNames[teamIndex]}'s comp and bans, so ${name} keeps ${pick.hero}.`);
    } else {
      setRollNote(`No hero is left for ${name} after bans.`);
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
        <Bans
          roles={game.roles}
          bans={bans}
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
          onRollPlayer={handleRollPlayer}
          rollNote={rollNote}
        />
      </main>
    </div>
  );
}
