// RepairDetailsPage.jsx
// The details of one repair (like design/screens/3-repair-details.html):
// a clickable status step bar with a "Cancel repair" button, the Customer and Device cards,
// Diagnosis, Parts to be used (coming soon), the status history (newest first)
// and the financial summary (original estimate, final cost, paid, remaining).
// "Edit Repair" opens a popup to change the repair; "Delete" removes it after a confirmation.

import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { deleteRepair, getRepair, updateRepairStatus } from '../services/api.js';
import { getStatusInfo } from '../utils/repairStatuses.js';
import { formatDateTime } from '../utils/formatDate.js';
import StatusTag from '../components/StatusTag.jsx';
import StatusStepBar from '../components/StatusStepBar.jsx';
import EditRepairModal from '../components/EditRepairModal.jsx';
import FinancialSummary from '../components/FinancialSummary.jsx';

// "Samsung" + "Galaxy A52" → "Samsung Galaxy A52"
function deviceName(device) {
  return [device.brand, device.model].filter(Boolean).join(' ');
}

// Shared style of the small uppercase card titles
const cardTitleClass = 'text-[11px] font-semibold uppercase tracking-wider text-muted';

function RepairDetailsPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // Data from the API
  const [repair, setRepair] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Changing the status
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusError, setStatusError] = useState('');

  // Edit popup and delete. The popup opens directly when coming from "Edit" in the Repairs list.
  const [editOpen, setEditOpen] = useState(Boolean(location.state && location.state.openEdit));
  const [deleting, setDeleting] = useState(false);
  const [pageMessage, setPageMessage] = useState(''); // green message after editing
  const [pageError, setPageError] = useState(''); // red message if deleting fails

  // Forget the "openEdit" request, so a page reload does not open the popup again
  useEffect(() => {
    if (location.state && location.state.openEdit) {
      navigate(location.pathname, { replace: true });
    }
  }, [location, navigate]);

  // Load the repair when the page opens (or when the id in the address changes)
  useEffect(() => {
    let cancelled = false; // ignore the answer if the user already left the page

    async function loadRepair() {
      setLoading(true);
      setLoadError('');
      try {
        const data = await getRepair(id);
        if (!cancelled) setRepair(data);
      } catch (apiError) {
        if (!cancelled) setLoadError(apiError.message);
      }
      if (!cancelled) setLoading(false);
    }

    loadRepair();
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Save a new status (a step clicked in the step bar, or CANCELLED)
  async function handleStatusChange(newStatus) {
    setSaving(true);
    setStatusMessage('');
    setStatusError('');
    setPageMessage(''); // hide an old "Repair updated" message
    try {
      const updatedRepair = await updateRepairStatus(repair.id, newStatus);
      setRepair(updatedRepair);
      setStatusMessage(`Status changed to ${getStatusInfo(updatedRepair.status).label}`);
    } catch (apiError) {
      setStatusError(apiError.message);
    }
    setSaving(false);
  }

  // Ask for confirmation before cancelling the repair
  function handleCancelRepair() {
    if (window.confirm(`Cancel repair ${repair.code}? You can still change its status later.`)) {
      handleStatusChange('CANCELLED');
    }
  }

  // The Edit popup saved the repair: show the new data and a success message
  function handleRepairSaved(updatedRepair) {
    setRepair(updatedRepair);
    setEditOpen(false);
    setStatusMessage('');
    setPageError('');
    setPageMessage(`Repair ${updatedRepair.code} updated.`);
  }

  // Ask for confirmation, delete the repair, then go back to the list with a message
  async function handleDelete() {
    if (!window.confirm(`Delete repair ${repair.code}? This cannot be undone.`)) {
      return;
    }
    setDeleting(true);
    setPageMessage('');
    setPageError('');
    try {
      await deleteRepair(repair.id);
      navigate('/repairs', { state: { message: `Repair ${repair.code} deleted.` } });
    } catch (apiError) {
      setPageError(apiError.message);
      setDeleting(false);
    }
  }

  // "Back to repairs" link, used in the error state
  const backLink = (
    <Link to="/repairs" className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-brand-dark hover:underline">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M19 12H5M12 19l-7-7 7-7" />
      </svg>
      Back to repairs
    </Link>
  );

  // --- Loading and error states ---
  if (loading) {
    return <p className="py-10 text-center text-muted">Loading the repair...</p>;
  }

  if (loadError) {
    return (
      <div className="rounded-xl border border-line bg-white px-6 py-12 text-center">
        <p className="text-base font-semibold">{loadError}</p>
        <p className="mt-1 text-muted">This repair does not exist or does not belong to your shop.</p>
        <div className="mt-4">{backLink}</div>
      </div>
    );
  }

  const accessoriesText = repair.accessories.length > 0 ? repair.accessories.map((item) => item.label).join(' · ') : 'None';
  const isCancelled = repair.status === 'CANCELLED';
  const repairCount = repair.customer._count.repairs;

  return (
    <>
      {/* Page header: left = back button + title, right = Edit Repair and Delete buttons */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        {/* Square back-arrow button, breadcrumb, title with status tag, date received */}
        <div className="flex items-center gap-4">
          <Link
            to="/repairs"
            aria-label="Back to repairs"
            title="Back to repairs"
            className="flex h-11 w-11 flex-none items-center justify-center rounded-lg border border-field bg-white text-ink hover:border-brand"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </Link>
          <div>
            <div className="text-[11px] font-semibold tracking-wider text-muted">
              <Link to="/repairs" className="hover:underline">REPAIRS</Link> › <b className="font-semibold text-brand-dark">DETAILS</b>
            </div>
            <h1 className="flex flex-wrap items-center gap-3 text-[28px] font-semibold leading-[34px] tracking-tight">
              {repair.code} · {deviceName(repair.device)}
              <StatusTag status={repair.status} />
            </h1>
            <p className="mt-0.5 text-muted">Received {formatDateTime(repair.createdAt)}</p>
          </div>
        </div>

        {/* Edit Repair and Delete buttons (top right, like the design) */}
        <div className="flex gap-2">
          {/* Same shape as the design's button: white, grey border, 44px high (like the back button) */}
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            disabled={deleting}
            className="inline-flex h-11 items-center rounded-lg border border-field bg-white px-3.5 font-semibold text-ink hover:border-brand disabled:opacity-50"
          >
            Edit Repair
          </button>
          {/* Same shape, red text and red border */}
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="inline-flex h-11 items-center rounded-lg border border-danger bg-white px-3.5 font-semibold text-danger hover:bg-red-50 disabled:opacity-50"
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>

      {/* Message after editing, or error if deleting failed */}
      {pageMessage && (
        <p className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 font-medium text-green-800">{pageMessage}</p>
      )}
      {pageError && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 font-medium text-danger">{pageError}</p>}

      {/* Status card: clickable step bar + "Cancel repair" button */}
      <section className="rounded-xl border border-line bg-white px-6 pb-5 pt-6 md:px-8">
        <div className="flex flex-col items-center gap-4 lg:flex-row">
          <div className="w-full flex-1">
            <StatusStepBar currentStatus={repair.status} onSelect={handleStatusChange} disabled={saving} />
          </div>

          {/* Small red button for the Cancelled status (hidden when already cancelled) */}
          {!isCancelled && (
            <button
              type="button"
              onClick={handleCancelRepair}
              disabled={saving}
              className="min-h-[44px] flex-none rounded-lg border border-red-200 bg-white px-4 text-sm font-semibold text-danger hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel repair
            </button>
          )}
        </div>

        <p className="mt-3.5 text-center text-xs text-muted">
          {saving
            ? 'Saving...'
            : isCancelled
              ? 'This repair is cancelled. Click a step to reopen it.'
              : 'Click a step to change the repair status'}
        </p>

        {/* Success or error message after changing the status */}
        {statusMessage && (
          <p className="mt-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 font-medium text-green-800">{statusMessage}</p>
        )}
        {statusError && (
          <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 font-medium text-danger">{statusError}</p>
        )}
      </section>

      {/* Main grid: details on the left (2/3), financial summary on the right (1/3) */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
        <div className="flex flex-col gap-6 xl:col-span-2">
          {/* Customer and device cards */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <section className="rounded-xl border border-line bg-white px-6 py-5">
              <div className={cardTitleClass}>Customer</div>
              <div className="mb-1 mt-1.5 text-lg font-semibold">{repair.customer.name}</div>
              <div className="flex items-center gap-2.5 text-slate-600">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
                </svg>
                {repair.customer.phone}
              </div>

              {/* How many repairs this customer has in this shop (counted by the server).
                  The link opens the Repairs list searched by this customer's phone. */}
              <div className="mt-3 border-t border-line pt-3 text-[13px] text-muted">
                Customer repair history ·{' '}
                <Link
                  to={`/repairs?search=${encodeURIComponent(repair.customer.phone)}`}
                  className="font-semibold text-brand-dark underline hover:text-brand"
                >
                  {repairCount} {repairCount === 1 ? 'repair' : 'repairs'}
                </Link>
              </div>
            </section>

            <section className="rounded-xl border border-line bg-white px-6 py-5">
              <div className={cardTitleClass}>Device</div>
              <div className="mb-1 mt-1.5 text-lg font-semibold">{deviceName(repair.device)}</div>
              <p className="mt-2 text-slate-600">
                <b className="font-semibold text-ink">Type:</b> {repair.device.type}
              </p>
              {/* "Condition" = the repair category, like the design ("Condition: Software") */}
              <p className="mt-2 text-slate-600">
                <b className="font-semibold text-ink">Condition:</b> {repair.category ? repair.category.name : 'Not specified'}
              </p>
              <p className="mt-2 text-slate-600">
                <b className="font-semibold text-ink">Accessories:</b> {accessoriesText}
              </p>
            </section>
          </div>

          {/* Diagnosis: the problem description only */}
          <section className="rounded-xl border border-line bg-white px-6 py-5">
            <div className={cardTitleClass}>Diagnosis</div>
            <div className="mt-3 rounded-lg border-l-4 border-blue-400 bg-brand-pale px-4 py-3">
              {repair.problemDescription || <span className="text-muted">No diagnosis yet</span>}
            </div>
          </section>

          {/* Parts to be used (parts are built in a later feature, so the table is empty for now) */}
          <section className="rounded-xl border border-line bg-white">
            <div className="flex items-start justify-between gap-3 px-6 pb-3.5 pt-5">
              <div className={`${cardTitleClass} mt-1`}>Parts to be used</div>
              {/* Disabled link; the wrapper shows the "Coming soon" tooltip */}
              <span title="Coming soon" className="cursor-not-allowed">
                <button type="button" disabled className="pointer-events-none text-[13px] font-semibold text-brand-dark opacity-60">
                  + Add from inventory
                </button>
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse">
                <thead>
                  <tr className="bg-page text-left text-[11px] font-semibold uppercase tracking-wider text-muted">
                    <th className="border-y border-line px-6 py-1.5">Part name</th>
                    <th className="border-y border-line px-6 py-1.5">Qty</th>
                    <th className="border-y border-line px-6 py-1.5">Unit price</th>
                    <th className="border-y border-line px-6 py-1.5 text-right">Total</th>
                  </tr>
                </thead>
              </table>
            </div>
            <p className="px-6 py-6 text-center text-muted">No parts recorded for this repair.</p>
          </section>

          {/* Status history timeline (newest first, the API already sorts it) */}
          <section className="rounded-xl border border-line bg-white px-6 py-5">
            <div className={cardTitleClass}>Status history</div>

            {repair.statusHistory.length === 0 ? (
              <p className="mt-3 text-muted">No status changes yet.</p>
            ) : (
              <ol className="mt-4 flex flex-col">
                {repair.statusHistory.map((entry, index) => (
                  <li key={entry.id} className="relative flex gap-4 pb-5 last:pb-0">
                    {/* Dot + vertical line (the line is hidden on the last item) */}
                    <div className="flex flex-col items-center">
                      <span className={`mt-1.5 h-3 w-3 flex-none rounded-full ${index === 0 ? 'bg-brand' : 'bg-field'}`} />
                      {index < repair.statusHistory.length - 1 && <span className="mt-1 w-0.5 flex-1 bg-line" />}
                    </div>
                    <div className="flex flex-col gap-1">
                      <StatusTag status={entry.status} />
                      <span className="text-xs text-muted">{formatDateTime(entry.changedAt)}</span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        {/* Right column: financial summary */}
        <div className="flex flex-col gap-6">
          <FinancialSummary repair={repair} />
        </div>
      </div>

      {/* The Edit repair popup */}
      {editOpen && <EditRepairModal repair={repair} onClose={() => setEditOpen(false)} onSaved={handleRepairSaved} />}
    </>
  );
}

export default RepairDetailsPage;
