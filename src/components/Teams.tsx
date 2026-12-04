import { Fragment, type CSSProperties } from 'react';
import { compToCounts } from '@/lib/comp';
import type { Pick, Roll, TeamComp, Unit } from '@/lib/types';
import CompPicker, { CompNumbers } from './CompPicker';
import { DiceIcon, HeroAvatar, RoleIcon, ShuffleIcon } from './icons';

interface TeamsProps {
  roll: Roll | null;
  compsEnabled: boolean;
  players: string[];
  roleNames: string[];
  unit: Unit;
  compPresets: string[];
  teamSize: number;
  teamNames: string[];
  rawTeamNames: string[];
  teamComps: TeamComp[];
  blocked: boolean;
  rollNote: string;
  onRename: (teamIndex: number, name: string) => void;
  onChooseComp: (teamIndex: number, choice: string) => void;
  onCustomCompChange: (teamIndex: number, roleIndex: number, delta: number) => void;
  onRollTeams: () => void;
  onRollHeroes: () => void;
  onRollPlayer: (teamIndex: number, name: string) => void;
}

const order = (index: number) => ({ '--order': index }) as CSSProperties;

export default function Teams({
  roll,
  compsEnabled,
  players,
  roleNames,
  unit,
  compPresets,
  teamSize,
  teamNames,
  rawTeamNames,
  teamComps,
  blocked,
  rollNote,
  onRename,
  onChooseComp,
  onCustomCompChange,
  onRollTeams,
  onRollHeroes,
  onRollPlayer,
}: TeamsProps) {
  const enoughPlayers = players.length >= 2;
  const isRolled = (player: Pick) => player.rolled ?? (roll?.heroesId != null || !!player.hero);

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
          <ShuffleIcon />
          <span>Roll teams</span>
        </button>
        <button type="button" className="roll-button roll-heroes" onClick={onRollHeroes} disabled={!roll}>
          <DiceIcon />
          <span>Roll {unit.many}</span>
        </button>
      </div>

      {blocked && (
        <p className="error roll-error" role="alert">
          Can't roll teams: a team would have more than {teamSize} players. Fix it in Players.
        </p>
      )}
      {!blocked && !enoughPlayers && <p className="hint roll-hint">Add at least 2 players to roll teams.</p>}
      {!blocked && enoughPlayers && playersChanged && (
        <p className="hint roll-hint">Players changed since this roll. Roll teams again to include everyone.</p>
      )}
      <p className="hint roll-hint" role="status">
        {rollNote}
      </p>

      <div className="teams">
        {teamNames.map((teamName, teamIndex) => {
          const team = roll?.teams[teamIndex] ?? null;
          const comp = teamComps[teamIndex];
          const drawn = comp.choice === 'random' ? (roll?.drawnComps?.[teamIndex] ?? null) : null;
          const counts = compToCounts(comp, drawn);
          const compTotal = counts ? counts.reduce((sum, count) => sum + count, 0) : 0;
          const rolledCounts =
            team?.some(isRolled)
              ? roleNames.map((role) => team.filter((player) => player.role === role).length)
              : null;

          return (
            <Fragment key={teamIndex}>
              {teamIndex === 1 && (
                <div className="versus" aria-hidden="true">
                  <span>VS</span>
                </div>
              )}
              <article className={`team team-${teamIndex + 1}`}>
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

                {compsEnabled && (
                  <details className="comp-details">
                    <summary>
                      <span className="comp-summary-label">Comp</span>
                      {comp.choice === 'random' && <span>Random</span>}
                      {counts ? (
                        <CompNumbers counts={counts} roleNames={roleNames} />
                      ) : (
                        comp.choice !== 'random' && <span>Any</span>
                      )}
                      {comp.choice === 'any' && rolledCounts && (
                        <span className="comp-rolled">
                          rolled <CompNumbers counts={rolledCounts} roleNames={roleNames} />
                        </span>
                      )}
                    </summary>
                    <CompPicker
                      label={`${teamName} comp`}
                      unit={unit}
                      roleNames={roleNames}
                      presets={compPresets}
                      choice={comp.choice}
                      custom={comp.custom}
                      maxTotal={teamSize}
                      onChoose={(choice) => onChooseComp(teamIndex, choice)}
                      onCustomChange={(roleIndex, delta) => onCustomCompChange(teamIndex, roleIndex, delta)}
                    />
                  </details>
                )}

                {team && counts && team.length > 0 && team.length !== compTotal && (
                  <p className="team-note">
                    {team.length > compTotal
                      ? `This comp covers ${compTotal} players; the other ${team.length - compTotal} get any role.`
                      : `${team.length} players for a ${compTotal}-player comp; ${compTotal - team.length} role slots are dropped at random.`}
                  </p>
                )}

                {!team ? (
                  <div className="team-empty">
                    <p>Roll teams to fill this team.</p>
                    <div className="ghost-slots" aria-hidden="true">
                      {Array.from({ length: teamSize }, (_, i) => (
                        <span key={i} style={order(i)} />
                      ))}
                    </div>
                  </div>
                ) : team.length === 0 ? (
                  <p className="team-empty">No players</p>
                ) : (
                  <ul key={roll?.id}>
                    {team.map((player, playerIndex) => (
                      <li key={player.name} style={order(playerIndex)}>
                        <span className="player-name">{player.name}</span>
                        <span className="pick-area">
                          <span className="pick" key={player.rollId ?? roll?.heroesId ?? 'none'}>
                            {isRolled(player) ? (
                              <>
                                <span className="pick-hero">{player.hero ?? `No ${unit.one} left`}</span>
                                {player.role && (
                                  <span className={`pick-role role-${player.role.toLowerCase()}`}>
                                    <RoleIcon role={player.role} />
                                    {player.role}
                                  </span>
                                )}
                              </>
                            ) : (
                              <span className="pick-pending">Not rolled yet</span>
                            )}
                          </span>
                          {isRolled(player) && player.hero && (
                            <HeroAvatar
                              key={`avatar-${player.rollId ?? roll?.heroesId ?? 'none'}`}
                              hero={player.hero}
                              className="avatar pick-avatar"
                            />
                          )}
                          <button
                            type="button"
                            className="player-roll-button"
                            aria-label={`${isRolled(player) ? 'Re-roll' : 'Roll'} ${unit.one} for ${player.name}`}
                            title={counts ? `Re-roll ${player.name}, keeping ${teamName}'s comp` : `Re-roll ${player.name}`}
                            onClick={() => onRollPlayer(teamIndex, player.name)}
                          >
                            <DiceIcon />
                          </button>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            </Fragment>
          );
        })}
      </div>
    </section>
  );
}
