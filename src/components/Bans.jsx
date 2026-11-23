export default function Bans({ roles, bans, onToggle, onClear }) {
  return (
    <section className="panel bans-panel">
      <div className="panel-head">
        <h2>Bans</h2>
        <span className="count">{bans.length}</span>
        {bans.length > 0 && (
          <button type="button" className="button button-ghost panel-action" onClick={onClear}>
            Clear bans
          </button>
        )}
      </div>
      <p className="hint">Tap a hero to ban them for this session.</p>

      {Object.entries(roles).map(([role, heroes]) => (
        <div key={role} className={`role-group role-${role.toLowerCase()}`}>
          <h3 className="role-label">
            <span className="role-dot" aria-hidden="true" />
            {role}
          </h3>
          <div className="hero-list">
            {heroes.map((hero) => (
              <button
                key={hero}
                type="button"
                className="hero"
                aria-pressed={bans.includes(hero)}
                onClick={() => onToggle(hero)}
              >
                {hero}
              </button>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
