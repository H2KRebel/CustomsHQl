import { GAMES } from './data/heroes.js';
import { rollHeroes, rollTeams } from './lib/roll.js';
import { compFromCounts, parseComp } from './lib/comp.js';
import { useLocalStorage } from './lib/useLocalStorage.js';
import Players from './components/Players.jsx';
import Bans from './components/Bans.jsx';
import Teams from './components/Teams.jsx';

const GAME_ID = 'marvel-rivals';
const game = GAMES[GAME_ID];
const roleNames = Object.keys(game.roles);
const compPresets = game.compPresets ?? [];
const MAX_PER_ROLE = 12;

export default function App() {
  const [players, setPlayers] = useLocalStorage('customshq.players', []);
  // Player name -> 1 or 2. Anyone not listed goes on a random team.
  const [assignments, setAssignments] = useLocalStorage('customshq.assignments', {});
  const [bans, setBans] = useLocalStorage(`customshq.bans.${GAME_ID}`, []);
  const [roll, setRoll] = useLocalStorage(`customshq.roll.${GAME_ID}`, null);
  // 'any', 'custom', or one of the game's preset comps such as '2-2-2'.
  const [savedComp, setCompChoice] = useLocalStorage(`customshq.comp.${GAME_ID}`, 'any');
  const [savedCustom, setCustomComp] = useLocalStorage(
    `customshq.customComp.${GAME_ID}`,
    roleNames.map(() => 2),
  );

  const compChoice =
    savedComp === 'any' || savedComp === 'custom' || compPresets.includes(savedComp) ? savedComp : 'any';
  const customComp = roleNames.map((_, i) => savedCustom[i] ?? 0);
  const compCounts =
    compChoice === 'any' ? null : compChoice === 'custom' ? customComp : parseComp(compChoice);
  const compTotal = compCounts ? compCounts.reduce((sum, count) => sum + count, 0) : null;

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
  }

  function toggleBan(hero) {
    setBans((current) =>
      current.includes(hero) ? current.filter((banned) => banned !== hero) : [...current, hero],
    );
  }

  function changeCustomComp(index, delta) {
    setCustomComp(
      customComp.map((count, i) => (i === index ? Math.min(MAX_PER_ROLE, Math.max(0, count + delta)) : count)),
    );
  }

  // New teams clear the heroes; roll heroes afterwards.
  function handleRollTeams() {
    const teams = rollTeams(players, assignments).map((names) =>
      names.map((name) => ({ name, role: null, hero: null })),
    );
    setRoll({ id: Date.now(), heroesId: null, teams });
  }

  // Keeps the current teams and rolls new roles and heroes, following the chosen comp.
  // Players removed since the teams were rolled are left out.
  function handleRollHeroes() {
    const names = roll.teams.map((team) =>
      team.map((player) => player.name).filter((name) => players.includes(name)),
    );
    const comp = compCounts && compFromCounts(compCounts, roleNames);
    setRoll({ ...roll, heroesId: Date.now(), teams: rollHeroes(names, game.roles, bans, comp) });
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
          onAdd={addPlayers}
          onRemove={removePlayer}
          onAssign={assignTeam}
          onResetTeams={() => setAssignments({})}
        />
        <Teams
          roll={roll}
          players={players}
          roleNames={roleNames}
          compPresets={compPresets}
          compChoice={compChoice}
          customComp={customComp}
          compTotal={compTotal}
          onChooseComp={setCompChoice}
          onCustomCompChange={changeCustomComp}
          onRollTeams={handleRollTeams}
          onRollHeroes={handleRollHeroes}
        />
        <Bans roles={game.roles} bans={bans} onToggle={toggleBan} onClear={() => setBans([])} />
      </main>
    </div>
  );
}
