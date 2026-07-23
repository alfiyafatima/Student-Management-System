import { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../features/auth/authSlice';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  Wallet,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import ChatBot from '../components/ChatBot';

const NAV_BY_ROLE = {
  ADMIN: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/students', label: 'Students', icon: Users },
    { to: '/teachers', label: 'Teachers', icon: GraduationCap },
    { to: '/courses', label: 'Courses', icon: BookOpen },
    { to: '/fees', label: 'Fees', icon: Wallet },
  ],
  TEACHER: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/courses', label: 'My Courses', icon: BookOpen },
  ],
  STUDENT: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/my-attendance', label: 'My Attendance', icon: CalendarCheck },
    { to: '/my-grades', label: 'My Grades', icon: ClipboardList },
    { to: '/my-fees', label: 'My Fees', icon: Wallet },
  ],
};

function SidebarContent({ navItems, user, onNavigate, onLogout }) {
  return (
    <>
      <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-900 text-white">
          <GraduationCap size={18} />
        </div>
        <span className="text-sm font-semibold text-ink">SMS</span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive ? 'bg-brand-100 text-brand-900' : 'text-muted hover:bg-slate-100 hover:text-ink'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="shrink-0 border-t border-slate-200 p-3">
        <div className="mb-2 px-3">
          <p className="truncate text-sm font-medium text-ink">{user?.name}</p>
          <p className="text-xs text-muted">{user?.role}</p>
        </div>
        <button
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted transition hover:bg-red-50 hover:text-danger"
        >
          <LogOut size={18} />
          Sign out
        </button>
      </div>
    </>
  );
}

export default function AppLayout() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = NAV_BY_ROLE[user?.role] || [];

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/login');
  };

  // Close the mobile drawer automatically whenever the route changes
  // (e.g. after tapping a nav link), so it doesn't stay open over the new page.
  const closeOnNavigate = () => setMobileOpen(false);

  const currentLabel = navItems.find((item) => location.pathname.startsWith(item.to))?.label || 'SMS';

  return (
    <div className="flex min-h-screen bg-surface">
      {/* Desktop sidebar — always visible at md and up */}
      <aside className="hidden w-60 flex-col border-r border-slate-200 bg-white md:flex">
        <SidebarContent navItems={navItems} user={user} onNavigate={() => {}} onLogout={handleLogout} />
      </aside>

      {/* Mobile drawer — slides in over content, only rendered open on small screens */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 flex h-full w-64 flex-col bg-white shadow-xl">
            <div className="flex items-center justify-end px-3 pt-3">
              <button
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-muted hover:bg-slate-100"
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>
            <SidebarContent
              navItems={navItems}
              user={user}
              onNavigate={closeOnNavigate}
              onLogout={handleLogout}
            />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile topbar — hidden at md and up since the sidebar is visible there */}
        <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 md:hidden">
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-1.5 text-muted hover:bg-slate-100"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <span className="text-sm font-semibold text-ink">{currentLabel}</span>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
          <Outlet />
        </main>
      </div>
      <ChatBot />
    </div>
  );
}