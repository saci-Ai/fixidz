// repairStatuses.js
// The 7 repair statuses: the value saved in the database, the label shown on screen,
// and the Tailwind classes of the coloured tag (colours from CLAUDE.md / the design).

export const REPAIR_STATUSES = [
  { value: 'RECEIVED', label: 'Received', className: 'bg-status-receivedBg text-status-receivedText' },
  { value: 'UNDER_DIAGNOSIS', label: 'Under Diagnosis', className: 'bg-status-diagnosisBg text-status-diagnosisText' },
  { value: 'WAITING_FOR_PARTS', label: 'Waiting for Parts', className: 'bg-status-waitingBg text-status-waitingText' },
  { value: 'IN_PROGRESS', label: 'In Progress', className: 'bg-status-progressBg text-status-progressText' },
  { value: 'READY_FOR_PICKUP', label: 'Ready for Pickup', className: 'bg-status-readyBg text-status-readyText' },
  { value: 'DELIVERED', label: 'Delivered', className: 'bg-status-deliveredBg text-status-deliveredText' },
  { value: 'CANCELLED', label: 'Cancelled', className: 'bg-status-cancelledBg text-status-cancelledText' },
];

// Finds the status info for a value like "IN_PROGRESS"
export function getStatusInfo(value) {
  return REPAIR_STATUSES.find((status) => status.value === value) || REPAIR_STATUSES[0];
}
