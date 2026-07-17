import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const linkClass = ({ isActive }) =>
  `text-sm font-medium transition-colors ${
    isActive ? 'text-amber-600' : 'text-stone-700 hover:text-amber-600'
  }`;

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const isAdmin = user?.profile?.role === 'admin';

  return (
    <nav className="bg-white/90 backdrop-blur-sm border-b border-stone-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="text-xl font-bold text-amber-700">
            Zanzibar Tours
          </Link>
          <div className="flex items-center gap-6">
            <NavLink to="/places" className={linkClass}>Places</NavLink>
            <NavLink to="/tours" className={linkClass}>Tours</NavLink>
            <NavLink to="/blog" className={linkClass}>Blog</NavLink>

            {isAuthenticated ? (
              <>
                {isAdmin ? (
                  <NavLink to="/admin-panel/places" className={linkClass}>Admin</NavLink>
                ) : (
                  <NavLink to="/my-bookings" className={linkClass}>My Bookings</NavLink>
                )}
                <span className="text-xs text-stone-400">{user?.username}</span>
                <button
                  onClick={logout}
                  className="ml-2 px-4 py-2 border border-stone-300 text-stone-700 text-sm font-medium rounded-lg hover:bg-stone-50 transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="ml-2 px-4 py-2 bg-amber-600 text-white text-sm font-medium rounded-lg hover:bg-amber-700 transition-colors"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
