import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  ListChecks,
  ClipboardList,
  User,
  LayoutGrid,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Role } from '../../utils/constants';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/interns', label: 'Interns', icon: Users },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/tasks', label: 'Tasks', icon: ListChecks },
  { to: '/admin/worklogs', label: 'Work Logs', icon: ClipboardList },
];

const INTERN_LINKS = [
  { to: '/intern', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/intern/tasks', label: 'My Tasks', icon: ListChecks },
  { to: '/intern/projects', label: 'My Projects', icon: FolderKanban },
  { to: '/intern/worklogs', label: 'My Work Logs', icon: ClipboardList },
  { to: '/intern/profile', label: 'My Profile', icon: User },
];

function SidebarContent({ onNavigate }) {
  const { user } = useAuth();
  const links = user?.role === Role.ADMIN ? ADMIN_LINKS : INTERN_LINKS;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 px-5 py-6">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-900 text-white">
          <LayoutGrid size={18} />
        </span>
        <span className="font-display text-base font-semibold tracking-tight text-ink-900">
          Internship Tracker
        </span>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'brand-gradient text-white shadow-soft'
                  : 'text-ink-500 hover:bg-ink-100 hover:text-ink-900'
              }`
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-5 py-5 text-xs text-ink-300">Internship Management System</div>
    </div>
  );
}

export default function Sidebar({ mobileOpen, onCloseMobile }) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-ink-100 bg-white md:block">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-ink-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-72 bg-white shadow-card">
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close menu"
              className="absolute right-3 top-5 rounded-full p-1.5 text-ink-400 hover:bg-ink-100"
            >
              <X size={18} />
            </button>
            <SidebarContent onNavigate={onCloseMobile} />
          </div>
        </div>
      )}
    </>
  );
}
