import { useState } from 'react';
import { Outlet, useLocation, matchPath } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const TITLE_ROUTES = [
  { path: '/admin', title: 'Dashboard' },
  { path: '/admin/interns', title: 'Interns' },
  { path: '/admin/interns/:id', title: 'Intern Detail' },
  { path: '/admin/projects', title: 'Projects' },
  { path: '/admin/projects/:id', title: 'Project Detail' },
  { path: '/admin/tasks', title: 'Tasks' },
  { path: '/admin/tasks/:id', title: 'Task Detail' },
  { path: '/admin/worklogs', title: 'Work Log Review' },
  { path: '/intern', title: 'Dashboard' },
  { path: '/intern/tasks', title: 'My Tasks' },
  { path: '/intern/tasks/:id', title: 'Task Detail' },
  { path: '/intern/projects', title: 'My Projects' },
  { path: '/intern/worklogs', title: 'My Work Logs' },
  { path: '/intern/profile', title: 'My Profile' },
];

function usePageTitle() {
  const { pathname } = useLocation();
  const match = TITLE_ROUTES.find((route) => matchPath({ path: route.path, end: true }, pathname));
  return match?.title || 'Internship Tracker';
}

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const title = usePageTitle();

  return (
    <div className="flex min-h-screen bg-cream-100">
      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar title={title} onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
