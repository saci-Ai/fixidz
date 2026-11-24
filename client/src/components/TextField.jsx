// TextField.jsx
// A label + input + (optional) hint or red error message, styled like the design.
// Any extra props (type, value, onChange, placeholder...) are passed to the <input>.

function TextField({ label, required = false, optional = false, hint, error, ...inputProps }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="text-[13px] font-semibold">
        {label}
        {required && <b className="text-danger"> *</b>}
        {optional && <i className="font-normal not-italic text-xs text-muted"> optional</i>}
      </span>
      <input
        className={`min-h-[44px] w-full rounded-md border bg-white px-3 text-ink ${
          error ? 'border-danger ring-1 ring-danger' : 'border-field'
        }`}
        {...inputProps}
      />
      {error ? <small className="text-xs text-danger">{error}</small> : hint && <small className="text-xs text-muted">{hint}</small>}
    </label>
  );
}

export default TextField;
