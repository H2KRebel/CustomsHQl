import CompPicker, { CompNumbers } from './CompPicker.jsx';

export default function Teams({
  roll,
  players,
  roleNames,
  compPresets,
  compChoice,
  customComp,
  compTotal,
  onChooseComp,
  onCustomCompChange,
  onRollTeams,
  onRollHeroes,
}) {
  const canRollTeams = players.length >= 2;
  // A roll saved by an older version has heroes but no heroesId.
  const heroesRolled =
    !!roll && (roll.heroesId != null || roll.teams.some((team) => team.some((player) => player.hero)));

  // Teams go stale when players are added or removed after the teams were rolled.
  const rolledNames = roll ? roll.teams.flat().map((player) => player.name) : [];
  const playersChanged =
    roll &&
    (rolledNames.length !== players.length || rolledNames.some((name) => !players.includes(name)));

  const sizeMismatch =
    roll && compTotal !== null && roll.teams.some((team) => team.length !== compTotal);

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

      <CompPicker
        roleNames={roleNames}
        presets={compPresets}
        choice={compChoice}
        custom={customComp}
        onChoose={onChooseComp}
        onCustomChange={onCustomCompChange}
      />

      <div className="roll-actions">
        <button
          type="button"
          className="roll-button roll-teams"
          onClick={onRollTeams}
          disabled={!canRollTeams}
        >
          Roll teams
        </button>
        <button type="button" className="roll-button roll-heroes" onClick={onRollHeroes} disabled={!roll}>
          Roll heroes
        </button>
      </div>

      {playersChanged && canRollTeams && (
        <p className="hint roll-hint">Players have changed since these teams were rolled. Roll teams to include everyone.</p>
      )}
      {sizeMismatch && (
        <p className="hint roll-hint">
          This comp is for {compTotal} per team. Extra players get any role; smaller teams drop slots at random.
        </p>
      )}

      {!roll && (
        <p className="empty">
          {canRollTeams
            ? 'Roll teams to split the players, then roll heroes to hand out roles and heroes.'
            : 'Add at least 2 players to roll teams.'}
        </p>
      )}

      {roll && (
        // Keyed by the teams roll so the reveal animation replays when teams change.
        <div className="teams" key={roll.id}>
          {roll.teams.map((team, teamIndex) => (
            <article key={teamIndex} className={`team team-${teamIndex + 1}`}>
              <div className="team-head">
                <h3>Team {teamIndex + 1}</h3>
                <span className="count">{team.length}</span>
                {heroesRolled && team.length > 0 && (
                  <span className="team-comp" title="Roles on this team">
                    <CompNumbers
                      counts={roleNames.map((role) => team.filter((player) => player.role === role).length)}
                      roleNames={roleNames}
                    />
                  </span>
                )}
              </div>
              {team.length === 0 ? (
                <p className="team-empty">No players</p>
              ) : (
                <ul>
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
          ))}
        </div>
      )}
    </section>
  );
}
