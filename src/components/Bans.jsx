export default function Bans({ roles, bans, open, onToggleOpen, onToggle, onClear }) {
  return (
    <section className="panel bans-panel" aria-label="Bans for everyone">
      <div className="bans-bar">
        <button
          type="button"
          className="bans-toggle"
          aria-expanded={open}
          aria-controls="ban-list"
          onClick={onToggleOpen}
        >
          <span className="bans-title">Bans</span>
          <span className="count">{bans.length}</span>
          <span className="chevron" aria-hidden="true" />
        </button>

        <div className="banned-chips">
          {bans.length === 0 ? (
            <span className="hint">No heroes banned for everyone.{open ? '' : ' Open to add bans.'}</span>
          ) : (
            bans.map((hero) => (
              <button
                key={hero}
                type="button"
                className="banned-chip"
                aria-label={`Unban ${hero}`}
                title="Unban"
                onClick={() => onToggle(hero)}
              >
                {hero}
                <span aria-hidden="true">×</span>
              </button>
            ))
          )}
        </div>

        {bans.length > 0 && (
          <button type="button" className="button button-ghost panel-action" onClick={onClear}>
            Clear bans
          </button>
        )}
      </div>

      <div id="ban-list" className="ban-list" hidden={!open}>
        <p className="hint">Tap a hero to ban them for everyone this session.</p>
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
      </div>
    </section>
  );
}
