import { useState } from 'react';

const TEAM_OPTIONS = [
  { value: 1, label: '1', name: 'Team 1' },
  { value: null, label: 'Random', name: 'Random team' },
  { value: 2, label: '2', name: 'Team 2' },
];

export default function Players({ players, assignments, teamNames, errors, onAdd, onRemove, onAssign, onResetTeams }) {
  const [draft, setDraft] = useState('');
  const [note, setNote] = useState('');

  const lockedCount = players.filter((player) => assignments[player]).length;

  function handleSubmit(event) {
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
        {note || 'Separate names with commas to add several at once.'}
      </p>

      {errors.map((error) => (
        <p key={error} className="error" role="alert">
          {error}
        </p>
      ))}

      {players.length > 0 && (
        <>
          <p className="hint list-hint">
            Lock a player to {teamNames[0]} (1) or {teamNames[1]} (2), or leave them on Random.
          </p>
          <ul className="player-list">
            {players.map((player) => {
              const team = assignments[player] ?? null;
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
                    className="icon-button"
                    onClick={() => onRemove(player)}
                    aria-label={`Remove ${player}`}
                    title="Remove"
                  >
                    ×
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
