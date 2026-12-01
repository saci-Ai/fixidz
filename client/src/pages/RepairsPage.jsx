// RepairsPage.jsx
// The list of repairs of the logged-in shop (like design/screens/2-repairs-list.html):
// search box, status filter, date filter, and a table. Shows a friendly message when empty.
// Clicking a row opens its details. Each row has a ☰ menu: Edit, Delete.
// The search box can be prefilled from the address, e.g. /repairs?search=0555123456.

import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { deleteRepair, getRepairs } from '../services/api.js';
import { REPAIR_STATUSES } from '../utils/repairStatuses.js';
import { formatPrice } from '../utils/formatPrice.js';
import { formatDate } from '../utils/formatDate.js';
import StatusTag from '../components/StatusTag.jsx';

// Options of the date filter (value sent to the API → label)
const DATE_OPTIONS = [
  { value: 'all', label: 'All time' },
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'Last 7 days' },
  { value: 'month', label: 'This month' },
];

// Avatar colours, picked from the customer id so a customer always has the same colour
const AVATAR_COLOURS = [
  'bg-brand-light text-brand-dark',
  'bg-pink-100 text-pink-700',
  'bg-green-100 text-green-700',
  'bg-violet-100 text-violet-700',
];

// "Yacine Benali" → "YB"
function getInitials(name) {
  return name
    .split(/\s+/)
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

// "Samsung" + "Galaxy A52" → "Samsung Galaxy A52"
function deviceName(device) {
  return [device.brand, device.model].filter(Boolean).join(' ');
}

// Shared style of the filter labels and selects
const filterLabelClass = 'flex flex-col gap-1 text-[11px] font-semibold uppercase tracking-wider text-muted';
const selectClass = 'min-h-[44px] rounded-md border border-field bg-white px-3 text-sm font-normal normal-case tracking-normal text-ink';

function RepairsPage() {
  const location = useLocation();
  const navigate = useNavigate(); // used to open a repair when its row is clicked

  const [searchParams] = useSearchParams();

  // Filters (the search starts with ?search= from the address, if any)
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('all');

  // Data from the API
  const [repairs, setRepairs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Id of the repair whose Actions menu is open (null = all menus closed)
  const [openMenuId, setOpenMenuId] = useState(null);

  // Green message: sent by another page (repair created / deleted), or set here after a delete
  const [successMessage, setSuccessMessage] = useState((location.state && location.state.message) || '');
  // Red message if deleting from the menu fails
  const [actionError, setActionError] = useState('');

  // Load the repairs each time a filter changes (wait 300 ms after typing in the search box)
  useEffect(() => {
    let cancelled = false; // ignore old answers if the filters changed again

    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getRepairs({ search: search.trim(), status, date });
        if (!cancelled) {
          setRepairs(data.repairs);
          setTotal(data.total);
        }
      } catch (apiError) {
        if (!cancelled) setError(apiError.message);
      }
      if (!cancelled) setLoading(false);
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search, status, date]);

  // Close the open Actions menu when the user clicks anywhere else or presses Escape
  useEffect(() => {
    if (openMenuId === null) return;

    function closeMenu() {
      setOpenMenuId(null);
    }
    function closeOnEscape(event) {
      if (event.key === 'Escape') setOpenMenuId(null);
    }

    document.addEventListener('click', closeMenu);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('click', closeMenu);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [openMenuId]);

  // "Delete" in the ☰ menu: confirm, delete, then remove the row from the table
  async function handleDelete(repair) {
    setOpenMenuId(null);
    if (!window.confirm(`Delete repair ${repair.code}? This cannot be undone.`)) {
      return;
    }
    setSuccessMessage('');
    setActionError('');
    try {
      await deleteRepair(repair.id);
      setRepairs(repairs.filter((item) => item.id !== repair.id));
      setTotal(total - 1);
      setSuccessMessage(`Repair ${repair.code} deleted.`);
    } catch (apiError) {
      setActionError(apiError.message);
    }
  }

  // Reset every filter
  function clearFilters() {
    setSearch('');
    setStatus('');
    setDate('all');
  }

  return (
    <>
      {/* Page header: breadcrumb, title with total, New Repair button */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold tracking-wider text-muted">
            MANAGEMENT › <b className="font-semibold text-brand-dark">REPAIRS</b>
          </div>
          <h1 className="flex items-center gap-3 text-[28px] font-semibold leading-[34px] tracking-tight">
            Repairs
            <span className="rounded-full bg-status-receivedBg px-2.5 py-0.5 text-xs font-semibold text-status-receivedText">
              {total} total
            </span>
          </h1>
        </div>
        <Link
          to="/repairs/new"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-brand px-3.5 font-semibold text-white hover:bg-brand-dark"
        >
          <span className="text-lg leading-none">+</span> New Repair
        </Link>
      </div>

      {/* Success message after creating or deleting a repair, error if deleting failed */}
      {successMessage && (
        <p className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 font-medium text-green-800">{successMessage}</p>
      )}
      {actionError && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 font-medium text-danger">{actionError}</p>}

      <section className="rounded-xl border border-line bg-white">
        {/* Filter bar */}
        <div className="flex flex-wrap items-end gap-4 px-6 py-4">
          <div className="relative flex min-w-[240px] flex-1 items-center">
            <svg className="absolute left-3 text-muted" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
            <input
              type="search"
              aria-label="Search repairs"
              placeholder="Search by customer, phone or device..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="min-h-[44px] w-full rounded-md border border-field bg-white pl-10 pr-3"
            />
          </div>

          <label className={filterLabelClass}>
            Status
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={selectClass}>
              <option value="">All statuses</option>
              {REPAIR_STATUSES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className={filterLabelClass}>
            Date
            <select value={date} onChange={(e) => setDate(e.target.value)} className={selectClass}>
              {DATE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          {/* Always visible, like the design: resets search, status and date */}
          <button type="button" onClick={clearFilters} className="min-h-[44px] text-[13px] font-semibold text-brand-dark hover:underline">
            Clear filters
          </button>
        </div>

        {/* Table of repairs. On big screens nothing is cut off, so the ☰ menu can go past the table */}
        <div className="overflow-x-auto border-t border-line lg:overflow-visible">
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr className="bg-page text-left text-[11px] font-semibold uppercase tracking-wider text-muted">
                <th className="border-b border-line px-6 py-1.5">Customer</th>
                <th className="border-b border-line px-6 py-1.5">Device</th>
                <th className="border-b border-line px-6 py-1.5">Received</th>
                <th className="border-b border-line px-6 py-1.5">Status</th>
                <th className="border-b border-line px-6 py-1.5">Cost</th>
                <th className="border-b border-line px-6 py-1.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {repairs.map((repair) => (
                // Clicking anywhere on the row opens the details page of this repair
                <tr
                  key={repair.id}
                  onClick={() => navigate(`/repairs/${repair.id}`)}
                  className="cursor-pointer border-b border-line last:border-b-0 hover:bg-page"
                >
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-9 w-9 flex-none items-center justify-center rounded-full text-xs font-bold ${
                          AVATAR_COLOURS[repair.customer.id % AVATAR_COLOURS.length]
                        }`}
                      >
                        {getInitials(repair.customer.name)}
                      </span>
                      <div>
                        {/* A real link too, so keyboard users can open the repair */}
                        <Link to={`/repairs/${repair.id}`} className="font-semibold hover:underline">
                          {repair.customer.name}
                        </Link>
                        <small className="block text-xs text-muted">
                          {repair.customer.phone} · {repair.code}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3.5">
                    {deviceName(repair.device)}
                    <small className="block text-xs text-muted">{repair.device.type}</small>
                  </td>
                  <td className="px-6 py-3.5">{formatDate(repair.createdAt)}</td>
                  <td className="px-6 py-3.5">
                    <StatusTag status={repair.status} />
                  </td>
                  <td className="px-6 py-3.5">
                    {/* The final cost with "final" if it exists, otherwise the estimate with "est." */}
                    {repair.finalPrice !== null ? (
                      <>
                        <b className="font-semibold">{formatPrice(repair.finalPrice)}</b>{' '}
                        <small className="text-xs text-muted">final</small>
                      </>
                    ) : repair.price !== null ? (
                      <>
                        <b className="font-semibold">{formatPrice(repair.price)}</b>{' '}
                        <small className="text-xs text-muted">est.</small>
                      </>
                    ) : (
                      <span className="text-muted">{formatPrice(null)}</span>
                    )}
                  </td>

                  {/* Actions menu. stopPropagation: clicks here must not open the row */}
                  <td className="px-6 py-3.5 text-right" onClick={(event) => event.stopPropagation()}>
                    <div className="relative inline-block">
                      <button
                        type="button"
                        aria-label={`Actions for ${repair.code}`}
                        aria-expanded={openMenuId === repair.id}
                        onClick={() => setOpenMenuId(openMenuId === repair.id ? null : repair.id)}
                        className={`flex h-11 w-11 items-center justify-center rounded-lg border ${
                          openMenuId === repair.id
                            ? 'border-brand bg-brand-light text-brand-dark'
                            : 'border-line bg-white text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                          <path d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                      </button>

                      {/* The menu opens below the button, like the design */}
                      {openMenuId === repair.id && (
                        <div className="absolute right-0 top-12 z-10 flex min-w-[176px] flex-col rounded-lg border border-line bg-white p-1 text-left shadow-lg">
                          {/* Opens the details page with the Edit popup already open */}
                          <Link
                            to={`/repairs/${repair.id}`}
                            state={{ openEdit: true }}
                            className="flex min-h-[40px] items-center rounded-md px-3 font-medium text-ink hover:bg-slate-100"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(repair)}
                            className="flex min-h-[40px] items-center rounded-md px-3 text-left font-medium text-danger hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Error, loading and empty states */}
          {error && <p className="px-6 py-10 text-center text-danger">{error}</p>}

          {!error && loading && repairs.length === 0 && <p className="px-6 py-10 text-center text-muted">Loading repairs...</p>}

          {!error && !loading && repairs.length === 0 && total === 0 && (
            <div className="px-6 py-12 text-center">
              <p className="text-base font-semibold">No repairs yet</p>
              <p className="mt-1 text-muted">When a customer drops off a device, create your first repair.</p>
              <Link to="/repairs/new" className="mt-4 inline-flex min-h-[44px] items-center rounded-lg bg-brand px-4 font-semibold text-white hover:bg-brand-dark">
                Create your first repair
              </Link>
            </div>
          )}

          {!error && !loading && repairs.length === 0 && total > 0 && (
            <p className="px-6 py-10 text-center text-muted">No repairs match these filters.</p>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-line px-6 py-3 text-xs text-muted">
          Showing {repairs.length} {repairs.length === 1 ? 'repair' : 'repairs'}
        </div>
      </section>
    </>
  );
}

export default RepairsPage;
