// StatusStepBar.jsx
// The clickable step bar of the Repair details page (like design/screens/3-repair-details.html).
// Past steps are green with a check mark, the current step is blue with its number,
// future steps are grey. Clicking a step calls onSelect(status).
// Cancelled is not a step: when the repair is cancelled, no step is highlighted.

// The 6 steps, in order (values from the RepairStatus enum)
const STEPS = [
  { value: 'RECEIVED', label: 'Received' },
  { value: 'UNDER_DIAGNOSIS', label: 'Under Diagnosis' },
  { value: 'WAITING_FOR_PARTS', label: 'Waiting for Parts' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'READY_FOR_PICKUP', label: 'Ready for Pickup' },
  { value: 'DELIVERED', label: 'Delivered' },
];

function StatusStepBar({ currentStatus, onSelect, disabled }) {
  // Position of the current step (-1 when the repair is cancelled)
  const currentIndex = STEPS.findIndex((step) => step.value === currentStatus);

  return (
    <div className="flex" role="group" aria-label="Repair status">
      {STEPS.map((step, index) => {
        const isPast = currentIndex !== -1 && index < currentIndex;
        const isCurrent = index === currentIndex;

        // Colours of the round dot
        let dotClass = 'border-field bg-white text-muted'; // future step
        if (isPast) dotClass = 'border-green-600 bg-green-600 text-white';
        if (isCurrent) dotClass = 'border-brand bg-brand text-white ring-4 ring-brand-light';

        // Colour of the label under the dot
        let labelClass = 'font-medium text-muted';
        if (isPast) labelClass = 'font-medium text-ink';
        if (isCurrent) labelClass = 'font-semibold text-brand-dark';

        return (
          <button
            key={step.value}
            type="button"
            onClick={() => onSelect(step.value)}
            disabled={disabled || isCurrent}
            aria-current={isCurrent ? 'step' : undefined}
            className="group relative flex min-w-0 flex-1 flex-col items-center gap-2 disabled:cursor-default"
          >
            {/* Line joining this step to the previous one (green when this step is reached) */}
            {index > 0 && (
              <span
                className={`absolute right-1/2 top-4 h-1 w-full ${
                  currentIndex !== -1 && index <= currentIndex ? 'bg-green-600' : 'bg-line'
                }`}
                aria-hidden="true"
              />
            )}

            {/* The round dot: check mark for past steps, number otherwise */}
            <span
              className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full border-2 font-semibold group-enabled:group-hover:border-brand ${dotClass}`}
            >
              {isPast ? '✓' : index + 1}
            </span>

            <span className={`text-center text-xs ${labelClass}`}>{step.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default StatusStepBar;
