// AppLayout.jsx
// The frame of every logged-in page: Sidebar on the left, Topbar on top,
// and the current page (<Outlet />) in the content area.

import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';

function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex w-full max-w-[1360px] flex-col gap-6 px-4 pb-10 pt-7 md:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
