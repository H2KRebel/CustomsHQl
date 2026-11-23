import { parseComp } from '../lib/comp.js';

const MAX_PER_ROLE = 12;

// Shows counts like 2-2-2 with each number in its role's colour.
export function CompNumbers({ counts, roleNames }) {
  return (
    <span className="comp-numbers">
      {counts.map((count, i) => (
        <span key={roleNames[i]}>
          {i > 0 && <span className="comp-sep">-</span>}
          <span className={`comp-number role-${roleNames[i].toLowerCase()}`}>{count}</span>
        </span>
      ))}
    </span>
  );
}

export default function CompPicker({ roleNames, presets, choice, custom, onChoose, onCustomChange }) {
  const describe = (counts) => counts.map((count, i) => `${count} ${roleNames[i]}`).join(', ');

  return (
    <div className="comp">
      <div className="comp-head">
        <span className="comp-title">Team comp</span>
        <span className="comp-legend">
          {roleNames.map((role) => (
            <span key={role} className={`legend-item role-${role.toLowerCase()}`}>
              <span className="role-dot" aria-hidden="true" />
              {role}
            </span>
          ))}
        </span>
      </div>

      <div className="comp-options" role="group" aria-label="Team comp">
        <button
          type="button"
          className="comp-option"
          aria-pressed={choice === 'any'}
          title="Every player gets a random role"
          onClick={() => onChoose('any')}
        >
          Any
        </button>
        {presets.map((preset) => (
          <button
            key={preset}
            type="button"
            className="comp-option"
            aria-pressed={choice === preset}
            title={describe(parseComp(preset))}
            onClick={() => onChoose(preset)}
          >
            <CompNumbers counts={parseComp(preset)} roleNames={roleNames} />
          </button>
        ))}
        <button
          type="button"
          className="comp-option"
          aria-pressed={choice === 'custom'}
          onClick={() => onChoose('custom')}
        >
          Custom
        </button>
      </div>

      {choice === 'custom' && (
        <div className="comp-custom">
          {roleNames.map((role, i) => (
            <div key={role} className={`stepper role-${role.toLowerCase()}`}>
              <span className="stepper-label">
                <span className="role-dot" aria-hidden="true" />
                {role}
              </span>
              <button
                type="button"
                className="stepper-button"
                aria-label={`Fewer ${role}`}
                disabled={custom[i] <= 0}
                onClick={() => onCustomChange(i, -1)}
              >
                −
              </button>
              <span className="stepper-value">{custom[i]}</span>
              <button
                type="button"
                className="stepper-button"
                aria-label={`More ${role}`}
                disabled={custom[i] >= MAX_PER_ROLE}
                onClick={() => onCustomChange(i, 1)}
              >
                +
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
