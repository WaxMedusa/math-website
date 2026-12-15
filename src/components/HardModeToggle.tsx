type HardModeToggleProps = {
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
  className?: string;
  describedBy?: string;
};

export function HardModeToggle({
  checked,
  onChange,
  disabled = false,
  className,
  describedBy,
}: HardModeToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label="Hard mode"
      aria-describedby={describedBy}
      title={
        disabled
          ? 'Hard mode is locked while an exam is running.'
          : checked
            ? 'Hard mode is on'
            : 'Hard mode is off'
      }
      className={`hard-toggle${checked ? ' is-on' : ''}${className ? ` ${className}` : ''}`}
      onClick={onChange}
      disabled={disabled}
    >
      <span className="hard-toggle-label">Hard mode</span>
      <span className="hard-toggle-track" aria-hidden="true">
        <span className="hard-toggle-thumb" />
      </span>
    </button>
  );
}
