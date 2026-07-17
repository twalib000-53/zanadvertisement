import { NavLink, Outlet } from 'react-router-dom';

const sidebarLink = ({ isActive }) =>
  `block px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
    isActive ? 'bg-amber-100 text-amber-800' : 'text-stone-600 hover:bg-stone-100'
  }`;

export default function AdminLayout() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      {/* Sidebar */}
      <aside className="w-56 bg-white border-r border-stone-200 shrink-0 p-4">
        <h2 className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-3 px-4">
          Admin Panel
        </h2>
        <nav className="space-y-1">
          <NavLink to="/admin-panel/places" className={sidebarLink}>Places</NavLink>
          <NavLink to="/admin-panel/tours" className={sidebarLink}>Tours</NavLink>
          <NavLink to="/admin-panel/bookings" className={sidebarLink}>Bookings</NavLink>
          <NavLink to="/admin-panel/blog" className={sidebarLink}>Blog</NavLink>
          <NavLink to="/admin-panel/inbox" className={sidebarLink}>Inbox</NavLink>
        </nav>
      </aside>

      {/* Content */}
      <div className="flex-1 p-6 overflow-auto">
        <Outlet />
      </div>
    </div>
  );
}
