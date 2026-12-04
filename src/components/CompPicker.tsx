import { parseComp } from '@/lib/comp';
import type { Unit } from '@/lib/types';
import { RoleIcon } from './icons';

export function CompNumbers({ counts, roleNames }: { counts: number[]; roleNames: string[] }) {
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

interface CompPickerProps {
  label: string;
  unit: Unit;
  roleNames: string[];
  presets: string[];
  choice: string;
  custom: number[];
  maxTotal: number;
  onChoose: (choice: string) => void;
  onCustomChange: (roleIndex: number, delta: number) => void;
}

export default function CompPicker({
  label,
  unit,
  roleNames,
  presets,
  choice,
  custom,
  maxTotal,
  onChoose,
  onCustomChange,
}: CompPickerProps) {
  const describe = (counts: number[]) => counts.map((count, i) => `${count} ${roleNames[i]}`).join(', ');
  const customTotal = custom.reduce((sum, count) => sum + count, 0);

  return (
    <div className="comp">
      <div className="comp-legend">
        {roleNames.map((role) => (
          <span key={role} className={`legend-item role-${role.toLowerCase()}`}>
            <RoleIcon role={role} />
            {role}
          </span>
        ))}
      </div>

      <div className="comp-options" role="group" aria-label={label}>
        <button
          type="button"
          className="comp-option"
          aria-pressed={choice === 'any'}
          title="Every player gets a random role"
          onClick={() => onChoose('any')}
        >
          Any
        </button>
        <button
          type="button"
          className="comp-option"
          aria-pressed={choice === 'random'}
          title={`Draw one of the preset comps at random each time ${unit.many} are rolled`}
          disabled={presets.length === 0}
          onClick={() => onChoose('random')}
        >
          Random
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

      {choice === 'random' && (
        <p className="hint comp-total">Each {unit.one} roll draws one of the {presets.length} preset comps.</p>
      )}

      {choice === 'custom' && (
        <>
          <div className="comp-custom">
            {roleNames.map((role, i) => (
              <div key={role} className={`stepper role-${role.toLowerCase()}`}>
                <span className="stepper-label">
                  <RoleIcon role={role} />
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
                  disabled={customTotal >= maxTotal}
                  onClick={() => onCustomChange(i, 1)}
                >
                  +
                </button>
              </div>
            ))}
          </div>
          <p className="hint comp-total">
            {customTotal} of {maxTotal} players
            {customTotal >= maxTotal ? ' (full team)' : ''}
          </p>
        </>
      )}
    </div>
  );
}
