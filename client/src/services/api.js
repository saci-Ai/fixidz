// api.js
// ALL calls from React to our Express API go through this file.
// Each call adds the Firebase ID token of the logged-in user, so the server knows which shop it is.

import { auth } from './firebase.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// An error from the API, with the HTTP status and the per-field messages (if any)
export class ApiError extends Error {
  constructor(message, status, fields) {
    super(message);
    this.status = status;
    this.fields = fields || {};
  }
}

// Sends one request to the API and returns the JSON answer (or throws an ApiError)
async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json' };

  // Add the Firebase token when someone is logged in
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(API_URL + path, { ...options, headers });
  } catch (error) {
    // The server is not running or the network is down
    throw new ApiError('Cannot reach the server. Is it running?', 0);
  }

  // Read the JSON body (an empty body becomes null)
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = (data && data.error) || 'Something went wrong';
    throw new ApiError(message, response.status, data && data.fields);
  }

  return data;
}

// Builds "?a=1&b=2" from an object, skipping empty values
function buildQuery(params) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.append(key, value);
    }
  });
  const text = query.toString();
  return text ? `?${text}` : '';
}

// ----- Shops -----

// Get the shop of the logged-in user (throws ApiError with status 403 if there is none)
export function getMyShop() {
  return request('/api/shops/me');
}

// Create the shop of the logged-in user: { name, phone, address }
export function createShop(shopData) {
  return request('/api/shops', { method: 'POST', body: JSON.stringify(shopData) });
}

// ----- Repairs -----

// List repairs with optional filters: { search, status, date } → { repairs, total }
export function getRepairs(filters = {}) {
  return request('/api/repairs' + buildQuery(filters));
}

// Get one repair by id
export function getRepair(id) {
  return request(`/api/repairs/${id}`);
}

// Create a new repair
export function createRepair(repairData) {
  return request('/api/repairs', { method: 'POST', body: JSON.stringify(repairData) });
}

// Edit a repair (customer, device, problem, category, accessories, price) → returns the updated repair
export function updateRepair(id, repairData) {
  return request(`/api/repairs/${id}`, { method: 'PUT', body: JSON.stringify(repairData) });
}

// Delete a repair → returns { message }
export function deleteRepair(id) {
  return request(`/api/repairs/${id}`, { method: 'DELETE' });
}

// Change the status of a repair (e.g. "IN_PROGRESS") → returns the updated repair
export function updateRepairStatus(id, status) {
  return request(`/api/repairs/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
}

// ----- Customers -----

// Find returning customers by name or phone
export function searchCustomers(search) {
  return request('/api/customers' + buildQuery({ search }));
}

// ----- Repair categories -----

// List the repair categories of the shop
export function getRepairCategories() {
  return request('/api/repair-categories');
}
