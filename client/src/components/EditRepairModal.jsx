// EditRepairModal.jsx
// The "Edit repair" popup of the Repair details page (like the modal in design/screens/3-repair-details.html).
// Sections: Customer, Device and problem, Accessories, Price. All fields are prefilled.
// The server checks every field again; its messages are shown under each field.
// Props: repair (the repair to edit), onClose(), onSaved(updatedRepair).

import { useEffect, useState } from 'react';
import { getRepairCategories, updateRepair } from '../services/api.js';
import { ACCESSORY_OPTIONS, DEVICE_TYPES } from '../utils/repairOptions.js';
import Chip from './Chip.jsx';
import TextField from './TextField.jsx';

// Shared style of the white sections and their titles
const sectionClass = 'rounded-xl border border-line bg-white p-6';
const sectionTitleClass = 'mb-4 text-base font-semibold';

function EditRepairModal({ repair, onClose, onSaved }) {
  // Saved accessory labels: the chips we know, and the others (shown in the free text box)
  const savedLabels = repair.accessories.map((item) => item.label);
  const otherLabels = savedLabels.filter((label) => !ACCESSORY_OPTIONS.includes(label));

  // --- Form fields, prefilled with the repair ---
  const [customerName, setCustomerName] = useState(repair.customer.name);
  const [customerPhone, setCustomerPhone] = useState(repair.customer.phone);
  const [deviceType, setDeviceType] = useState(repair.device.type);
  const [deviceBrand, setDeviceBrand] = useState(repair.device.brand);
  const [deviceModel, setDeviceModel] = useState(repair.device.model || '');
  const [categoryId, setCategoryId] = useState(repair.categoryId);
  const [problemDescription, setProblemDescription] = useState(repair.problemDescription || '');
  const [accessories, setAccessories] = useState(savedLabels.filter((label) => ACCESSORY_OPTIONS.includes(label)));
  const [otherAccessories, setOtherAccessories] = useState(otherLabels.join(', '));
  const [price, setPrice] = useState(repair.price === null ? '' : String(repair.price));

  // --- Form state ---
  const [categories, setCategories] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Device types: keep the saved type in the list even if it is not a usual one
  const deviceTypes = DEVICE_TYPES.includes(repair.device.type) ? DEVICE_TYPES : [...DEVICE_TYPES, repair.device.type];

  // Load the repair categories of the shop once
  useEffect(() => {
    getRepairCategories()
      .then(setCategories)
      .catch((apiError) => setFormError(apiError.message));
  }, []);

  // Close the popup with the Escape key (not while saving)
  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === 'Escape' && !saving) onClose();
    }
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [saving, onClose]);

  // Click on a category chip: select it, or unselect it if it was already selected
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

    // Accessory list = checked chips + the free text split on commas ("case, cable" → 2 items)
    const extraLabels = otherAccessories.split(',').map((label) => label.trim()).filter(Boolean);

    const repairData = {
      customerName,
      customerPhone,
      deviceType,
      deviceBrand,
      deviceModel,
      categoryId,
      problemDescription,
      price, // "" = price not yet determined
      accessories: [...accessories, ...extraLabels],
    };

    try {
      const updatedRepair = await updateRepair(repair.id, repairData);
      onSaved(updatedRepair);
    } catch (apiError) {
      setFieldErrors(apiError.fields || {});
      setFormError(apiError.message);
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6" role="dialog" aria-modal="true" aria-labelledby="edit-repair-title">
      {/* Dark background: clicking it closes the popup */}
      <div className="absolute inset-0 bg-ink/50" onClick={() => !saving && onClose()} aria-hidden="true" />

      <div className="relative flex max-h-full w-full max-w-[760px] flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
        {/* Header: title, subtitle, close button */}
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div>
            <h2 id="edit-repair-title" className="text-lg font-semibold">
              Edit repair
            </h2>
            <p className="text-muted">{repair.code} · Update the information, then save.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close"
            className="flex h-11 w-11 flex-none items-center justify-center rounded-lg text-muted hover:bg-slate-100"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
          {/* Scrollable body with the 4 sections */}
          <div className="flex flex-1 flex-col gap-4 overflow-auto bg-page px-6 py-5">
            {/* General error message */}
            {formError && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 font-medium text-danger">{formError}</p>}

            {/* ---------- Customer ---------- */}
            <section className={sectionClass}>
              <h3 className={sectionTitleClass}>Customer</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  label="Full name"
                  required
                  autoComplete="off"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  error={fieldErrors.customerName}
                />
                <TextField
                  label="Phone number"
                  required
                  type="tel"
                  hint="10 digits, Algerian number"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  error={fieldErrors.customerPhone}
                />
              </div>
            </section>

            {/* ---------- Device and problem ---------- */}
            <section className={sectionClass}>
              <h3 className={sectionTitleClass}>Device and problem</h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-semibold">Type</span>
                  <select
                    value={deviceType}
                    onChange={(e) => setDeviceType(e.target.value)}
                    className="min-h-[44px] rounded-md border border-field bg-white px-3"
                  >
                    {deviceTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </label>
                <TextField
                  label="Brand"
                  required
                  value={deviceBrand}
                  onChange={(e) => setDeviceBrand(e.target.value)}
                  error={fieldErrors.deviceBrand}
                />
                <TextField label="Model" optional value={deviceModel} onChange={(e) => setDeviceModel(e.target.value)} />
              </div>

              {/* Category: ONE (optional) */}
              <div className="mt-5 flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold" id="edit-category-label">
                  Category <i className="text-xs font-normal not-italic text-muted">optional · choose one</i>
                </span>
                <div className="flex flex-wrap gap-2" role="group" aria-labelledby="edit-category-label">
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

              {/* Problem description (optional, BR-01) */}
              <label className="mt-5 flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold">
                  Problem description <i className="text-xs font-normal not-italic text-muted">optional</i>
                </span>
                <textarea
                  placeholder="Write the problem or the diagnosis..."
                  value={problemDescription}
                  onChange={(e) => setProblemDescription(e.target.value)}
                  className="min-h-[88px] w-full resize-y rounded-md border border-field bg-white px-3 py-2.5"
                />
              </label>
            </section>

            {/* ---------- Accessories ---------- */}
            <section className={sectionClass}>
              <h3 className={sectionTitleClass}>
                Accessories <i className="text-xs font-normal not-italic text-muted">optional</i>
              </h3>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Accessories">
                {ACCESSORY_OPTIONS.map((label) => (
                  <Chip key={label} label={label} selected={accessories.includes(label)} onClick={() => toggleAccessory(label)} />
                ))}
              </div>
              <input
                type="text"
                aria-label="Other accessories"
                placeholder="Anything else, separated by commas, e.g. black silicone case, USB cable"
                value={otherAccessories}
                onChange={(e) => setOtherAccessories(e.target.value)}
                className="mt-3 min-h-[44px] w-full rounded-md border border-field bg-white px-3"
              />
              {fieldErrors.accessories && <small className="mt-1.5 block text-xs text-danger">{fieldErrors.accessories}</small>}
            </section>

            {/* ---------- Price ---------- */}
            <section className={sectionClass}>
              <h3 className={sectionTitleClass}>Price</h3>
              <label className="flex flex-col gap-1.5 sm:max-w-xs">
                <span className="sr-only">Price in DA</span>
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
                  <small className="text-xs text-muted">Leave empty to show "Price not yet determined".</small>
                )}
              </label>
            </section>
          </div>

          {/* Footer: hint, Cancel and Save changes */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-white px-6 py-4">
            <span className="text-xs text-muted">Fields marked * are required.</span>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="min-h-[44px] rounded-lg border border-field bg-white px-4 font-semibold hover:border-brand"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] rounded-lg bg-brand px-6 font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditRepairModal;
