// MoneyField.jsx
// One optional amount in DA: a label, a number input with "DA" at the end, and a red error under it.
// Used by the Cost section of the Edit repair popup.

function MoneyField({ label, value, onChange, error }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="text-[13px] font-semibold">
        {label} <i className="text-xs font-normal not-italic text-muted">optional</i>
      </span>
      <div className="relative flex items-center">
        <input
          type="number"
          min="0"
          step="100"
          placeholder="Not known yet"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`min-h-[44px] w-full rounded-md border bg-white pl-3 pr-11 ${
            error ? 'border-danger ring-1 ring-danger' : 'border-field'
          }`}
        />
        <em className="absolute right-3 font-semibold not-italic text-muted">DA</em>
      </div>
      {error && <small className="text-xs text-danger">{error}</small>}
    </label>
  );
}

export default MoneyField;
