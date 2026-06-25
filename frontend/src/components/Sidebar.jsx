import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navByRole = {
  employee: [
    { to: '/portal', label: 'My Tickets' },
  ],
  staff: [
    { to: '/desk', label: 'All Tickets' },
  ],
  manager: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/desk', label: 'All Tickets' },
  ],
};

export default function Sidebar() {
  const { user } = useAuth();
  const links = navByRole[user?.role] || [];

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex h-16 items-center border-b border-slate-200 px-6">
        <div>
          <div className="text-lg font-bold text-slate-900">HelpDesk Lite</div>
          <div className="text-xs text-slate-500">Internal Support</div>
        </div>
      </div>
      <nav className="flex flex-1 flex-col gap-1 p-4">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
