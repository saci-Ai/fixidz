// RepairDetailsPage.jsx
// The details of one repair (like design/screens/3-repair-details.html):
// customer, device, accessories, problem, category, price, a clickable status step bar,
// a "Cancel repair" button and the status history (newest first).
// "Edit Repair" opens a popup to change the repair; "Delete" removes it after a confirmation.
// Payments and warranty come later ("Coming soon").

import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { deleteRepair, getRepair, updateRepairStatus } from '../services/api.js';
import { getStatusInfo } from '../utils/repairStatuses.js';
import { formatPrice } from '../utils/formatPrice.js';
import { formatDateTime } from '../utils/formatDate.js';
import StatusTag from '../components/StatusTag.jsx';
import StatusStepBar from '../components/StatusStepBar.jsx';
import EditRepairModal from '../components/EditRepairModal.jsx';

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
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            disabled={deleting}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-field bg-white px-3.5 font-semibold text-ink hover:border-brand disabled:opacity-50"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
            </svg>
            Edit Repair
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-red-200 bg-white px-3.5 font-semibold text-danger hover:bg-red-50 disabled:opacity-50"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
            </svg>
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

      {/* Main grid: details on the left (2/3), payments and warranty on the right (1/3) */}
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

              {/* How many repairs this customer has in this shop (counted by the server) */}
              <div className="mt-3 border-t border-line pt-3 text-[13px] text-muted">
                Customer repair history ·{' '}
                <b className="font-semibold text-ink">
                  {repairCount} {repairCount === 1 ? 'repair' : 'repairs'}
                </b>
              </div>
            </section>

            <section className="rounded-xl border border-line bg-white px-6 py-5">
              <div className={cardTitleClass}>Device</div>
              <div className="mb-1 mt-1.5 text-lg font-semibold">{deviceName(repair.device)}</div>
              <p className="mt-2 text-slate-600">
                <b className="font-semibold text-ink">Type:</b> {repair.device.type}
              </p>
              <p className="mt-2 text-slate-600">
                <b className="font-semibold text-ink">Accessories:</b> {accessoriesText}
              </p>
            </section>
          </div>

          {/* Repair details: problem, category, price */}
          <section className="rounded-xl border border-line bg-white px-6 py-5">
            <div className={cardTitleClass}>Problem</div>
            <div className="mt-3 rounded-lg border-l-4 border-blue-400 bg-brand-pale px-4 py-3">
              {repair.problemDescription || <span className="text-muted">No description yet</span>}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className={cardTitleClass}>Category</div>
                <div className="mt-1 font-semibold">
                  {repair.category ? repair.category.name : <span className="font-normal text-muted">No category</span>}
                </div>
              </div>
              <div>
                <div className={cardTitleClass}>Price</div>
                <div className={`mt-1 ${repair.price === null ? 'text-muted' : 'font-semibold'}`}>{formatPrice(repair.price)}</div>
              </div>
            </div>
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

        {/* Right column: payments and warranty (built in a later feature) */}
        <div className="flex flex-col gap-6">
          <section className="flex flex-col gap-3 rounded-xl bg-navy p-6 text-white">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">Payments</div>
            <div className="flex items-baseline justify-between text-slate-200">
              <span>Price</span>
              <b className="text-xl font-semibold text-white">{formatPrice(repair.price)}</b>
            </div>
            <p className="rounded-lg bg-white/10 px-3 py-3 text-slate-200">Coming soon</p>
          </section>

          <section className="rounded-xl border border-line bg-white px-6 py-5">
            <div className={cardTitleClass}>Warranty</div>
            <p className="mt-3 rounded-lg border border-dashed border-field bg-page px-4 py-3 text-muted">Coming soon</p>
          </section>
        </div>
      </div>

      {/* The Edit repair popup */}
      {editOpen && <EditRepairModal repair={repair} onClose={() => setEditOpen(false)} onSaved={handleRepairSaved} />}
    </>
  );
}

export default RepairDetailsPage;
