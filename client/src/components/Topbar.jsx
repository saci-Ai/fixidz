// Topbar.jsx
// The white bar at the top (64px): shop name · address on the left,
// and on the right a bell button (no function yet) and the account avatar
// with a small menu (email + Log out).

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

      <div className="flex items-center gap-2">
        {/* Notifications bell (no function yet, will be used later) */}
        <button
          type="button"
          aria-label="Notifications"
          className="flex h-11 w-11 items-center justify-center rounded-lg text-muted hover:bg-slate-100"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M10 21a2 2 0 0 0 4 0" />
          </svg>
        </button>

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
      </div>
    </header>
  );
}

export default Topbar;
