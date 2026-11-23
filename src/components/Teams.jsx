import CompPicker, { CompNumbers } from './CompPicker.jsx';
import { compToCounts } from '../lib/comp.js';

export default function Teams({
  roll,
  players,
  roleNames,
  compPresets,
  teamSize,
  teamNames,
  rawTeamNames,
  teamComps,
  blocked,
  onRename,
  onChooseComp,
  onCustomCompChange,
  onRollTeams,
  onRollHeroes,
}) {
  const enoughPlayers = players.length >= 2;
  // A roll saved by an older version has heroes but no heroesId.
  const heroesRolled =
    !!roll && (roll.heroesId != null || roll.teams.some((team) => team.some((player) => player.hero)));

  // Teams go stale when players are added or removed after the teams were rolled.
  const rolledNames = roll ? roll.teams.flat().map((player) => player.name) : [];
  const playersChanged =
    roll &&
    (rolledNames.length !== players.length || rolledNames.some((name) => !players.includes(name)));

  return (
    <section className="panel teams-panel">
      <div className="panel-head">
        <h2>Teams</h2>
        {roll && (
          <span className="count">
            {roll.teams[0].length} v {roll.teams[1].length}
          </span>
        )}
      </div>

      <div className="roll-actions">
        <button
          type="button"
          className="roll-button roll-teams"
          onClick={onRollTeams}
          disabled={!enoughPlayers || blocked}
        >
          Roll teams
        </button>
        <button type="button" className="roll-button roll-heroes" onClick={onRollHeroes} disabled={!roll}>
          Roll heroes
        </button>
      </div>

      {blocked && (
        <p className="error roll-error" role="alert">
          Can't roll teams yet: a team would have more than {teamSize} players. See Players to fix it.
        </p>
      )}
      {!blocked && !enoughPlayers && <p className="hint roll-hint">Add at least 2 players to roll teams.</p>}
      {!blocked && enoughPlayers && playersChanged && (
        <p className="hint roll-hint">Players have changed since these teams were rolled. Roll teams to include everyone.</p>
      )}

      <div className="teams">
        {teamNames.map((teamName, teamIndex) => {
          const team = roll?.teams[teamIndex] ?? null;
          const comp = teamComps[teamIndex];
          const counts = compToCounts(comp);
          const compTotal = counts ? counts.reduce((sum, count) => sum + count, 0) : null;
          const rolledCounts =
            heroesRolled && team?.length
              ? roleNames.map((role) => team.filter((player) => player.role === role).length)
              : null;

          return (
            <article key={teamIndex} className={`team team-${teamIndex + 1}`}>
              <div className="team-head">
                <input
                  className="team-name"
                  value={rawTeamNames[teamIndex]}
                  placeholder={`Team ${teamIndex + 1}`}
                  maxLength={24}
                  aria-label={`Name of team ${teamIndex + 1}`}
                  title="Click to rename"
                  onChange={(event) => onRename(teamIndex, event.target.value)}
                />
                {team && (
                  <span className="count">
                    {team.length}/{teamSize}
                  </span>
                )}
              </div>

              <details className="comp-details">
                <summary>
                  <span className="comp-summary-label">Comp</span>
                  {counts ? <CompNumbers counts={counts} roleNames={roleNames} /> : <span>Any</span>}
                  {!counts && rolledCounts && (
                    <span className="comp-rolled">
                      rolled <CompNumbers counts={rolledCounts} roleNames={roleNames} />
                    </span>
                  )}
                </summary>
                <CompPicker
                  label={`${teamName} comp`}
                  roleNames={roleNames}
                  presets={compPresets}
                  choice={comp.choice}
                  custom={comp.custom}
                  maxTotal={teamSize}
                  onChoose={(choice) => onChooseComp(teamIndex, choice)}
                  onCustomChange={(roleIndex, delta) => onCustomCompChange(teamIndex, roleIndex, delta)}
                />
              </details>

              {team && counts && team.length > 0 && team.length !== compTotal && (
                <p className="team-note">
                  {team.length > compTotal
                    ? `This comp covers ${compTotal} players; the other ${team.length - compTotal} get any role.`
                    : `${team.length} players for a ${compTotal}-player comp; ${compTotal - team.length} role slots are dropped at random.`}
                </p>
              )}

              {!team ? (
                <p className="team-empty">Roll teams to fill this team.</p>
              ) : team.length === 0 ? (
                <p className="team-empty">No players</p>
              ) : (
                // Keyed by the teams roll so the reveal animation replays when teams change.
                <ul key={roll.id}>
                  {team.map((player, playerIndex) => (
                    <li key={player.name} style={{ '--order': playerIndex }}>
                      <span className="player-name">{player.name}</span>
                      {/* Keyed by the heroes roll so each new pick animates in. */}
                      <span className="pick" key={roll.heroesId ?? 'none'}>
                        {heroesRolled ? (
                          <>
                            <span className="pick-hero">{player.hero ?? 'No hero left'}</span>
                            {player.role && (
                              <span className={`pick-role role-${player.role.toLowerCase()}`}>
                                <span className="role-dot" aria-hidden="true" />
                                {player.role}
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="pick-pending">Hero not rolled</span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
