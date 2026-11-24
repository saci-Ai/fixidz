// formatPrice.js
// Shows a price in Algerian dinars, e.g. 12500 → "12 500 DA".
// An empty price is shown as "Price not yet determined", never 0 (FR-11).

export function formatPrice(price) {
  if (price === null || price === undefined) {
    return 'Price not yet determined';
  }

  // Put a space every 3 digits: 12500 → "12 500"
  const withSpaces = String(price).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${withSpaces} DA`;
}
