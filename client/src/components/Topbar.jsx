// Topbar.jsx
// The white bar at the top (64px): shop name · address on the left,
// and on the right the account avatar with a small menu (email + Log out).

import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

function Topbar() {
  const { user, shop, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  // Avatar letters: the first 2 letters of the email
  const initials = (user.email || '?').slice(0, 2).toUpperCase();

  return (
    <header className="flex h-16 items-center justify-between border-b border-line bg-white px-4 md:px-8">
      <div>
        <b className="font-semibold">{shop.name}</b>
        {shop.address && <span className="text-muted"> · {shop.address}</span>}
      </div>

      {/* Account menu */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Account menu"
          aria-expanded={menuOpen}
          className="flex h-11 w-11 items-center justify-center rounded-full"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-xs font-semibold text-white">
            {initials}
          </span>
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-12 z-40 w-60 rounded-[10px] border border-line bg-white p-1.5 shadow-lg">
            <div className="mb-1.5 border-b border-line px-3 pb-3 pt-2.5">
              <b className="block truncate font-semibold">{user.email}</b>
              <small className="text-xs text-muted">Owner · {shop.name}</small>
            </div>
            <button
              type="button"
              onClick={logout}
              className="flex min-h-[44px] w-full items-center rounded-md px-3 text-left font-medium text-danger hover:bg-red-50"
            >
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default Topbar;
