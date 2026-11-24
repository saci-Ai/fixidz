// AuthLayout.jsx
// The frame of the Login and Sign up pages: a white card in the middle of the page,
// with the FixiDZ logo, a title and a subtitle on top.

import Logo from './Logo.jsx';

function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <section className="rounded-xl border border-line bg-white p-6 md:p-8">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </section>
      </div>
    </div>
  );
}

export default AuthLayout;
