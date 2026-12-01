// FinancialSummary.jsx
// The dark "FINANCIAL SUMMARY" card of the Repair details page (like design/screens/3-repair-details.html):
// original estimate, final cost, amount paid, remaining balance, and a "Record Payment" button.
// Amount due = final cost if there is one, otherwise the original estimate (BR-03).
// An empty price is shown as "Price not yet determined", never 0 (FR-11).

import { formatPrice } from '../utils/formatPrice.js';

function FinancialSummary({ repair }) {
  // Amount paid = sum of all the payments (0 DA until payments are built)
  const amountPaid = repair.payments.reduce((sum, payment) => sum + payment.amount, 0);

  // What the customer has to pay in the end
  const amountDue = repair.finalPrice !== null ? repair.finalPrice : repair.price;

  return (
    <section className="flex flex-col gap-3.5 rounded-xl bg-navy p-6 text-white">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">Financial summary</div>

      {/* Original estimate */}
      <div className="flex items-center justify-between gap-3 text-slate-200">
        <span>Original estimate</span>
        <b className="text-right font-semibold text-white">{formatPrice(repair.price)}</b>
      </div>

      {/* Final cost (big number) */}
      <div className="flex items-baseline justify-between gap-3 border-t border-white/15 pt-3.5 text-slate-200">
        <span>Final cost</span>
        {repair.finalPrice !== null ? (
          <b className="text-[28px] font-semibold leading-8 text-white">{formatPrice(repair.finalPrice)}</b>
        ) : (
          <b className="text-right font-semibold text-white">{formatPrice(null)}</b>
        )}
      </div>

      {/* Amount paid (green) */}
      <div className="flex items-center justify-between gap-3 text-green-400">
        <span>Amount paid</span>
        <b className="font-semibold">{formatPrice(amountPaid)}</b>
      </div>

      {/* Remaining balance = amount due − amount paid */}
      <div className="flex items-center justify-between gap-3 rounded-lg bg-white/10 p-3 text-slate-200">
        <span>Remaining balance</span>
        <b className="text-right font-semibold text-amber-400">
          {amountDue === null ? formatPrice(null) : formatPrice(amountDue - amountPaid)}
        </b>
      </div>

      {/* Record Payment: built in a later feature. The wrapper shows the "Coming soon" tooltip. */}
      <span title="Coming soon" className="block cursor-not-allowed">
        <button
          type="button"
          disabled
          className="pointer-events-none flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-brand font-semibold text-white opacity-60"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          Record Payment
        </button>
      </span>
    </section>
  );
}

export default FinancialSummary;
