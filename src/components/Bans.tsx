import type { RoleMap, Unit } from '@/lib/types';
import { CloseIcon, HeroAvatar, RoleIcon } from './icons';

interface BansProps {
  roles: RoleMap;
  bans: string[];
  unit: Unit;
  open: boolean;
  onToggleOpen: () => void;
  onToggle: (hero: string) => void;
  onClear: () => void;
}

export default function Bans({ roles, bans, unit, open, onToggleOpen, onToggle, onClear }: BansProps) {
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
            <span className="hint">
              No {unit.many} banned{open ? '.' : ' — open to add some.'}
            </span>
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
                <HeroAvatar hero={hero} />
                {hero}
                <CloseIcon size={10} />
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
        <p className="hint">Tap {unit.many} to ban them for everyone.</p>
        {Object.entries(roles).map(([role, heroes]) => (
          <div key={role} className={`role-group role-${role.toLowerCase()}`}>
            <h3 className="role-label">
              <RoleIcon role={role} />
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
                  <HeroAvatar hero={hero} />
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
