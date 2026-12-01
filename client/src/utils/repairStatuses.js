// repairStatuses.js
// The repair statuses: the value saved in the database, the label shown on screen,
// and the Tailwind classes of the coloured tag (colours from CLAUDE.md / the design).
// The app uses 5 steps (like the design) + Cancelled.
// UNDER_DIAGNOSIS still exists in the database (old repairs), but it is shown as "In Progress".

export const REPAIR_STATUSES = [
  { value: 'RECEIVED', label: 'Received', className: 'bg-status-receivedBg text-status-receivedText' },
  { value: 'IN_PROGRESS', label: 'In Progress', className: 'bg-status-progressBg text-status-progressText' },
  { value: 'WAITING_FOR_PARTS', label: 'Waiting for Parts', className: 'bg-status-waitingBg text-status-waitingText' },
  { value: 'READY_FOR_PICKUP', label: 'Ready for Pickup', className: 'bg-status-readyBg text-status-readyText' },
  { value: 'DELIVERED', label: 'Delivered', className: 'bg-status-deliveredBg text-status-deliveredText' },
  { value: 'CANCELLED', label: 'Cancelled', className: 'bg-status-cancelledBg text-status-cancelledText' },
];

// The 5 steps of the step bar, in order (everything except Cancelled)
export const STATUS_STEPS = REPAIR_STATUSES.filter((status) => status.value !== 'CANCELLED');

// Old status that is no longer used: treat it as IN_PROGRESS
export function normalizeStatus(value) {
  return value === 'UNDER_DIAGNOSIS' ? 'IN_PROGRESS' : value;
}

// Finds the status info for a value like "IN_PROGRESS"
export function getStatusInfo(value) {
  const normalized = normalizeStatus(value);
  return REPAIR_STATUSES.find((status) => status.value === normalized) || REPAIR_STATUSES[0];
}
