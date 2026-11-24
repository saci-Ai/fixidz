// Sidebar.jsx
// The dark blue menu on the left (248px), like the design:
// logo, a box with the logged-in shop's name, and the navigation links.
// For now only "Repairs" works; the other pages are shown as "Soon".

import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from './Logo.jsx';

// SVG paths of the menu icons (copied from the design)
const ICONS = {
  dashboard: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  repairs: 'M14.7 6.3a4 4 0 0 0-5.4 5.1L3 17.7 6.3 21l6.3-6.3a4 4 0 0 0 5.1-5.4l-2.6 2.6-2.4-.6-.6-2.4z',
  inventory: 'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',
  payments: 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM2 10h20',
  reports: 'M3 3v18h18M7 15l4-4 3 3 5-6',
  settings: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
};

// One menu icon
function MenuIcon({ name }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

// A menu item that is not built yet (greyed out, not clickable)
function SoonLink({ icon, label }) {
  return (
    <span className="flex min-h-[44px] cursor-default items-center gap-3 rounded-lg px-3 font-medium text-slate-300/50" title="Coming soon">
      <MenuIcon name={icon} />
      <span className="flex-1">{label}</span>
      <small className="text-[11px] uppercase tracking-wide">Soon</small>
    </span>
  );
}

function Sidebar() {
  const { shop } = useAuth();

  return (
    <aside className="flex w-full flex-none flex-col gap-5 bg-navy px-3.5 py-5 text-slate-300 md:w-[248px]">
      <Logo light />

      {/* Box with the logged-in shop's name */}
      <div className="rounded-[10px] bg-white/[.08] px-3 py-2.5 font-semibold text-white">
        {shop.name}
        <small className="block text-xs font-normal text-slate-300">{shop.address ? `${shop.address} · Owner` : 'Owner'}</small>
      </div>

      {/* Navigation links */}
      <nav className="flex flex-1 flex-col gap-1" aria-label="Main">
        <SoonLink icon="dashboard" label="Dashboard" />
        <NavLink
          to="/repairs"
          className={({ isActive }) =>
            `flex min-h-[44px] items-center gap-3 rounded-lg px-3 font-medium ${
              isActive ? 'bg-brand text-white' : 'text-slate-300 hover:bg-white/[.08] hover:text-white'
            }`
          }
        >
          <MenuIcon name="repairs" />
          Repairs
        </NavLink>
        <SoonLink icon="inventory" label="Inventory" />
        <SoonLink icon="payments" label="Payments & Warranties" />
        <hr className="my-2 border-white/[.14]" />
        <SoonLink icon="reports" label="Reports & Analytics" />
        <SoonLink icon="settings" label="Settings" />
      </nav>
    </aside>
  );
}

export default Sidebar;
