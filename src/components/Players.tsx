import { useState, type FormEvent } from 'react';
import type { Assignments, PlayerBans as PlayerBanMap, RoleMap, TeamNumber, Unit } from '@/lib/types';
import { BanIcon, CloseIcon, HeroAvatar, RoleIcon } from './icons';

const TEAM_OPTIONS: { value: TeamNumber | null; label: string; name: string }[] = [
  { value: 1, label: '1', name: 'Team 1' },
  { value: null, label: 'Random', name: 'Random team' },
  { value: 2, label: '2', name: 'Team 2' },
];

interface PlayerBansProps {
  id: string;
  player: string;
  roles: RoleMap;
  bans: string[];
  unit: Unit;
  playerBans: string[];
  onToggle: (hero: string) => void;
  onClear: () => void;
  onClose: () => void;
}

function PlayerBans({ id, player, roles, bans, unit, playerBans, onToggle, onClear, onClose }: PlayerBansProps) {
  const allHeroes = new Set(Object.values(roles).flat());
  const left = [...allHeroes].filter((hero) => !bans.includes(hero) && !playerBans.includes(hero)).length;

  return (
    <div className="player-bans" id={id}>
      <div className="player-bans-head">
        <p className="hint">
          <strong>{player}</strong> can still roll {left} of {allHeroes.size} {unit.many}. Tap {unit.many} to
          ban them for {player} only.
        </p>
        {playerBans.length > 0 && (
          <button type="button" className="button button-ghost" onClick={onClear}>
            Clear
          </button>
        )}
        <button type="button" className="button button-ghost" onClick={onClose}>
          Done
        </button>
      </div>

      {Object.entries(roles).map(([role, heroes]) => (
        <div key={role} className={`role-group role-${role.toLowerCase()}`}>
          <h3 className="role-label">
            <RoleIcon role={role} />
            {role}
          </h3>
          <div className="hero-list">
            {heroes.map((hero) => {
              const global = bans.includes(hero);
              return (
                <button
                  key={hero}
                  type="button"
                  className="hero hero-small"
                  aria-pressed={global || playerBans.includes(hero)}
                  disabled={global}
                  title={global ? 'Banned for everyone' : undefined}
                  onClick={() => onToggle(hero)}
                >
                  <HeroAvatar hero={hero} />
                  {hero}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

interface PlayersProps {
  players: string[];
  assignments: Assignments;
  teamNames: string[];
  errors: string[];
  roles: RoleMap;
  unit: Unit;
  bans: string[];
  playerBans: PlayerBanMap;
  onAdd: (names: string[]) => void;
  onRemove: (name: string) => void;
  onAssign: (name: string, team: TeamNumber | null) => void;
  onResetTeams: () => void;
  onTogglePlayerBan: (name: string, hero: string) => void;
  onClearPlayerBans: (name: string) => void;
}

export default function Players({
  players,
  assignments,
  teamNames,
  errors,
  roles,
  unit,
  bans,
  playerBans,
  onAdd,
  onRemove,
  onAssign,
  onResetTeams,
  onTogglePlayerBan,
  onClearPlayerBans,
}: PlayersProps) {
  const [draft, setDraft] = useState('');
  const [note, setNote] = useState('');
  const [editing, setEditing] = useState<string | null>(null);

  const lockedCount = players.filter((player) => assignments[player]).length;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const taken = new Set(players.map((player) => player.toLowerCase()));
    const added = [];
    const skipped = [];

    for (const name of draft.split(',').map((part) => part.trim())) {
      if (!name) continue;
      if (taken.has(name.toLowerCase())) {
        skipped.push(name);
      } else {
        taken.add(name.toLowerCase());
        added.push(name);
      }
    }

    if (added.length > 0) onAdd(added);
    setDraft('');
    setNote(skipped.length > 0 ? `Already on the list: ${skipped.join(', ')}` : '');
  }

  return (
    <section className="panel players-panel">
      <div className="panel-head">
        <h2>Players</h2>
        <span className="count">{players.length}</span>
        {lockedCount > 0 && (
          <button type="button" className="button button-ghost panel-action" onClick={onResetTeams}>
            Make all random
          </button>
        )}
      </div>

      <form className="add-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Player name"
          aria-label="Player name"
          autoComplete="off"
        />
        <button type="submit" className="button button-primary">
          Add
        </button>
      </form>
      <p className="hint" role="status">
        {note || 'Add several at once with commas.'}
      </p>

      {errors.map((error) => (
        <p key={error} className="error" role="alert">
          {error}
        </p>
      ))}

      {players.length > 0 && (
        <>
          <p className="hint list-hint">
            Lock players to {teamNames[0]} (1) or {teamNames[1]} (2), or leave them on Random.{' '}
            <span className="inline-icon">
              <BanIcon />
            </span>{' '}
            bans {unit.many} for one player.
          </p>
          <ul className="player-list">
            {players.map((player, index) => {
              const team = assignments[player] ?? null;
              const personal = playerBans[player] ?? [];
              const isEditing = editing === player;
              return (
                <li key={player} className="player-row" data-team={team ?? undefined}>
                  <span className="player-row-name">{player}</span>
                  <div className="team-picker" role="group" aria-label={`Team for ${player}`}>
                    {TEAM_OPTIONS.map((option) => (
                      <button
                        key={option.name}
                        type="button"
                        className={option.value ? `team-option team-option-${option.value}` : 'team-option'}
                        aria-pressed={team === option.value}
                        aria-label={option.name}
                        title={option.value ? `Lock to ${teamNames[option.value - 1]}` : 'Random team'}
                        onClick={() => onAssign(player, option.value)}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="player-ban-button"
                    data-active={personal.length > 0 || undefined}
                    aria-expanded={isEditing}
                    aria-controls={`player-bans-${index}`}
                    aria-label={`Bans for ${player}`}
                    title={personal.length > 0 ? `${personal.length} banned for ${player}` : `Ban ${unit.many} for ${player}`}
                    onClick={() => setEditing(isEditing ? null : player)}
                  >
                    <BanIcon />
                    {personal.length > 0 && <span className="player-ban-count">{personal.length}</span>}
                  </button>
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => onRemove(player)}
                    aria-label={`Remove ${player}`}
                    title="Remove"
                  >
                    <CloseIcon />
                  </button>
                  {isEditing && (
                    <PlayerBans
                      id={`player-bans-${index}`}
                      player={player}
                      roles={roles}
                      unit={unit}
                      bans={bans}
                      playerBans={personal}
                      onToggle={(hero) => onTogglePlayerBan(player, hero)}
                      onClear={() => onClearPlayerBans(player)}
                      onClose={() => setEditing(null)}
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
