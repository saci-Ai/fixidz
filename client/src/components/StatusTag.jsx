// StatusTag.jsx
// The coloured rounded "pill" that shows the status of a repair (e.g. "In Progress").

import { getStatusInfo } from '../utils/repairStatuses.js';

function StatusTag({ status }) {
  const info = getStatusInfo(status);

  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${info.className}`}>
      {info.label}
    </span>
  );
}

export default StatusTag;
