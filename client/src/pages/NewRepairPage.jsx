// NewRepairPage.jsx
// Form to register a new repair (like design/screens/4-new-repair.html, adapted to our database):
// - Customer: pick a returning customer OR type a new name + phone
// - Device: type, brand, model
// - Reported problem: ONE repair category (optional) + a description (optional, BR-01)
// - Accessories left with the device (optional)
// - Estimated cost in DA (optional, BR-01)
// The server checks every field again and returns clear messages.

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createRepair, getRepairCategories, searchCustomers } from '../services/api.js';
import { formatDateTime } from '../utils/formatDate.js';
import Chip from '../components/Chip.jsx';
import TextField from '../components/TextField.jsx';

// The device types to choose from
const DEVICE_TYPES = ['Phone', 'Tablet', 'Laptop', 'Other'];

// The accessory chips (from the design)
const ACCESSORY_OPTIONS = ['Charger', 'Battery', 'Case', 'SIM card', 'Original box'];

// Shared style of the white cards and their titles
const cardClass = 'rounded-xl border border-line bg-white p-6';
const cardTitleClass = 'mb-4 text-base font-semibold';

function NewRepairPage() {
  const navigate = useNavigate();

  // --- Customer ---
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerResults, setCustomerResults] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null); // a returning customer, or null
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');

  // --- Device and problem ---
  const [deviceType, setDeviceType] = useState('Phone');
  const [deviceBrand, setDeviceBrand] = useState('');
  const [deviceModel, setDeviceModel] = useState('');
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState(null);
  const [problemDescription, setProblemDescription] = useState('');
  const [accessories, setAccessories] = useState([]); // checked accessory chips
  const [otherAccessory, setOtherAccessory] = useState('');

  // --- Cost ---
  const [price, setPrice] = useState('');

  // --- Form state ---
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // The date shown in "Date received" (the server saves the real one)
  const [openedAt] = useState(() => new Date());

  // Load the repair categories of the shop once (the "Reported problem" chips)
  useEffect(() => {
    getRepairCategories()
      .then(setCategories)
      .catch((apiError) => setFormError(apiError.message));
  }, []);

  // Search returning customers 300 ms after the user stops typing
  useEffect(() => {
    const text = customerSearch.trim();
    if (!text) {
      setCustomerResults([]);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const results = await searchCustomers(text);
        if (!cancelled) setCustomerResults(results);
      } catch (apiError) {
        if (!cancelled) setFormError(apiError.message);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [customerSearch]);

  // Pick a returning customer from the search results
  function pickCustomer(customer) {
    setSelectedCustomer(customer);
    setCustomerSearch('');
    setCustomerResults([]);
  }

  // Click on a problem chip: select it, or unselect it if it was already selected
  function toggleCategory(id) {
    setCategoryId(categoryId === id ? null : id);
  }

  // Click on an accessory chip: add it to the list or remove it
  function toggleAccessory(label) {
    if (accessories.includes(label)) {
      setAccessories(accessories.filter((item) => item !== label));
    } else {
      setAccessories([...accessories, label]);
    }
  }

  // Send the form to the API
  async function handleSubmit(event) {
    event.preventDefault();
    setFieldErrors({});
    setFormError('');
    setSaving(true);

    // The accessory list = checked chips + the free text (if any)
    const accessoryList = otherAccessory.trim() ? [...accessories, otherAccessory.trim()] : accessories;

    const repairData = {
      customerId: selectedCustomer ? selectedCustomer.id : null,
      customerName: selectedCustomer ? '' : customerName,
      customerPhone: selectedCustomer ? '' : customerPhone,
      deviceType,
      deviceBrand,
      deviceModel,
      categoryId,
      problemDescription,
      price, // "" = price not yet determined
      accessories: accessoryList,
    };

    try {
      const repair = await createRepair(repairData);
      // Back to the list, with a success message
      navigate('/repairs', { state: { message: `Repair ${repair.code} created for ${repair.customer.name}.` } });
    } catch (apiError) {
      setFieldErrors(apiError.fields || {});
      setFormError(apiError.message);
      setSaving(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  return (
    <>
      {/* Page header: back button, breadcrumb, title */}
      <div className="flex items-center gap-4">
        <Link
          to="/repairs"
          aria-label="Back to repairs"
          className="flex h-11 w-11 flex-none items-center justify-center rounded-lg border border-field bg-white hover:border-brand"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <div className="text-[11px] font-semibold tracking-wider text-muted">
            REPAIRS › <b className="font-semibold text-brand-dark">NEW</b>
          </div>
          <h1 className="text-[28px] font-semibold leading-[34px] tracking-tight">New repair</h1>
          <p className="mt-0.5 text-muted">Register the device, then give the ticket to the customer.</p>
        </div>
      </div>

      {/* General error message */}
      {formError && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 font-medium text-danger">{formError}</p>}

      <form onSubmit={handleSubmit} noValidate className="grid items-start gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-6">
          {/* ---------- Customer card ---------- */}
          <section className={cardClass}>
            <h2 className={cardTitleClass}>Customer</h2>

            {selectedCustomer ? (
              // A returning customer is picked
              <div className="flex items-center justify-between gap-3 rounded-lg bg-brand-pale px-4 py-3">
                <div>
                  <b className="font-semibold">{selectedCustomer.name}</b>
                  <small className="block text-xs text-muted">{selectedCustomer.phone} · returning customer</small>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCustomer(null)}
                  className="min-h-[44px] rounded-md border border-field bg-white px-4 font-semibold hover:bg-slate-100"
                >
                  Change
                </button>
              </div>
            ) : (
              <>
                {/* Search a returning customer */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-semibold" id="customer-search-label">
                    Find a returning customer
                  </span>
                  <div className="relative">
                    <input
                      type="search"
                      aria-labelledby="customer-search-label"
                      placeholder="Search by name or phone..."
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      className="min-h-[44px] w-full rounded-md border border-field bg-white px-3"
                    />
                    {customerSearch.trim() && (
                      <ul className="absolute left-0 right-0 top-12 z-10 rounded-lg border border-line bg-white p-1 shadow-lg">
                        {customerResults.length === 0 && <li className="px-3 py-2 text-muted">No customer found. Add a new one below.</li>}
                        {customerResults.map((customer) => (
                          <li key={customer.id}>
                            <button
                              type="button"
                              onClick={() => pickCustomer(customer)}
                              className="flex min-h-[44px] w-full items-center justify-between rounded-md px-3 text-left hover:bg-slate-100"
                            >
                              <b className="font-semibold">{customer.name}</b>
                              <span className="text-muted">{customer.phone}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                {/* "or add a new customer" divider */}
                <div className="my-[18px] flex items-center gap-3 text-xs text-muted before:flex-1 before:border-t before:border-line before:content-[''] after:flex-1 after:border-t after:border-line after:content-['']">
                  or add a new customer
                </div>

                {/* New customer */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    label="Full name"
                    required
                    placeholder="e.g. Yacine Benali"
                    autoComplete="off"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    error={fieldErrors.customerName}
                  />
                  <TextField
                    label="Phone number"
                    required
                    type="tel"
                    placeholder="0555 12 34 56"
                    hint="10 digits, Algerian number"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    error={fieldErrors.customerPhone}
                  />
                </div>
              </>
            )}
            {fieldErrors.customerId && <small className="mt-2 block text-xs text-danger">{fieldErrors.customerId}</small>}
          </section>

          {/* ---------- Device and problem card ---------- */}
          <section className={cardClass}>
            <h2 className={cardTitleClass}>Device and problem</h2>

            {/* Device: type, brand, model */}
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold">Type</span>
                <select
                  value={deviceType}
                  onChange={(e) => setDeviceType(e.target.value)}
                  className="min-h-[44px] rounded-md border border-field bg-white px-3"
                >
                  {DEVICE_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </label>
              <TextField
                label="Brand"
                required
                placeholder="e.g. Samsung, Apple, Dell"
                value={deviceBrand}
                onChange={(e) => setDeviceBrand(e.target.value)}
                error={fieldErrors.deviceBrand}
              />
              <TextField
                label="Model"
                optional
                placeholder="e.g. Galaxy A52, iPhone 12"
                value={deviceModel}
                onChange={(e) => setDeviceModel(e.target.value)}
              />
            </div>

            {/* Reported problem: ONE category (optional) */}
            <div className="mt-5 flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold" id="problem-label">
                Reported problem <i className="text-xs font-normal not-italic text-muted">optional · choose one</i>
              </span>
              <div className="flex flex-wrap gap-2" role="group" aria-labelledby="problem-label">
                {categories.map((category) => (
                  <Chip
                    key={category.id}
                    label={category.name}
                    selected={categoryId === category.id}
                    onClick={() => toggleCategory(category.id)}
                  />
                ))}
              </div>
              {fieldErrors.categoryId && <small className="text-xs text-danger">{fieldErrors.categoryId}</small>}
            </div>
            <textarea
              aria-label="Problem details"
              placeholder="Write more about the problem (optional)"
              value={problemDescription}
              onChange={(e) => setProblemDescription(e.target.value)}
              className="mt-3 min-h-[88px] w-full resize-y rounded-md border border-field bg-white px-3 py-2.5"
            />

            {/* Accessories (optional) */}
            <div className="mt-5 flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold" id="accessories-label">
                Accessories that come with the device <i className="text-xs font-normal not-italic text-muted">optional</i>
              </span>
              <div className="flex flex-wrap gap-2" role="group" aria-labelledby="accessories-label">
                {ACCESSORY_OPTIONS.map((label) => (
                  <Chip key={label} label={label} selected={accessories.includes(label)} onClick={() => toggleAccessory(label)} />
                ))}
              </div>
            </div>
            <input
              type="text"
              aria-label="Other accessories"
              placeholder="Write anything else left with the device, e.g. black silicone case"
              value={otherAccessory}
              onChange={(e) => setOtherAccessory(e.target.value)}
              className="mt-3 min-h-[44px] w-full rounded-md border border-field bg-white px-3"
            />
          </section>
        </div>

        {/* ---------- Estimated cost card (right column) ---------- */}
        <aside className={`${cardClass} lg:sticky lg:top-4`}>
          <h2 className={cardTitleClass}>Estimated cost</h2>

          <div className="flex items-center justify-between gap-3 rounded-lg bg-slate-100 px-3.5 py-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted">Date received</span>
            <b className="font-semibold">{formatDateTime(openedAt)}</b>
          </div>
          <p className="mb-5 mt-1.5 text-xs text-muted">Recorded automatically when you create the repair.</p>

          <label className="flex flex-col gap-1.5">
            <span className="sr-only">Estimated cost in DA</span>
            <div className="relative flex items-center">
              <input
                type="number"
                min="0"
                step="100"
                placeholder="Leave empty if not known yet"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className={`min-h-[44px] w-full rounded-md border bg-white pl-3 pr-11 ${
                  fieldErrors.price ? 'border-danger ring-1 ring-danger' : 'border-field'
                }`}
              />
              <em className="absolute right-3 font-semibold not-italic text-muted">DA</em>
            </div>
            {fieldErrors.price ? (
              <small className="text-xs text-danger">{fieldErrors.price}</small>
            ) : (
              <small className="text-xs text-muted">Optional. You can adjust it after the diagnosis.</small>
            )}
          </label>

          <button
            type="submit"
            disabled={saving}
            className="mt-5 flex min-h-[48px] w-full items-center justify-center rounded-lg bg-brand font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Create repair'}
          </button>
          <Link
            to="/repairs"
            className="mt-2.5 flex min-h-[44px] w-full items-center justify-center rounded-lg border border-field bg-white font-semibold hover:border-brand"
          >
            Cancel
          </Link>
        </aside>
      </form>
    </>
  );
}

export default NewRepairPage;
