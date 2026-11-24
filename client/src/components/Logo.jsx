// Logo.jsx
// The FixiDZ logo: a blue square with a wrench icon + the name.
// "light" = white text (on the navy sidebar), otherwise dark text (on white pages).

function Logo({ light = false }) {
  return (
    <div className={`flex items-center gap-2.5 px-2 text-xl font-semibold ${light ? 'text-white' : 'text-ink'}`}>
      <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-brand">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L3 17.7 6.3 21l6.3-6.3a4 4 0 0 0 5.1-5.4l-2.6 2.6-2.4-.6-.6-2.4z" />
        </svg>
      </span>
      FixiDZ
    </div>
  );
}

export default Logo;
