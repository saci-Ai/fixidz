// Chip.jsx
// A rounded button that can be turned on/off (used for "Reported problem" and "Accessories").
// When selected it turns blue with a check mark, like the design.

function Chip({ label, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`inline-flex min-h-[44px] items-center rounded-full border px-4 ${
        selected
          ? 'border-brand bg-brand-light font-semibold text-brand-dark'
          : 'border-field bg-white font-medium text-slate-700 hover:border-brand'
      }`}
    >
      {selected && <span className="mr-2">✓</span>}
      {label}
    </button>
  );
}

export default Chip;
