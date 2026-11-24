// formatDate.js
// Small helpers to show dates like in the design: "26 Oct 2026" and "26 Oct 2026 · 10:12".

// Date only, e.g. "26 Oct 2026"
export function formatDate(value) {
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Date and time, e.g. "26 Oct 2026 · 10:12"
export function formatDateTime(value) {
  const time = new Date(value).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return `${formatDate(value)} · ${time}`;
}
