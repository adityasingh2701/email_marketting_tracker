import { Link, useLocation } from 'react-router-dom';
import { logout, getUser } from '../services/auth';

/**
 * Navbar — top navigation bar with branding, links, and user menu.
 * Features glassmorphism effect and active link highlighting.
 */
function Navbar() {
  const location = useLocation();
  const user = getUser();

  const navLinks = [
    { path: '/', label: 'Dashboard', icon: '📊' },
    { path: '/campaigns', label: 'Campaigns', icon: '📧' },
    { path: '/analytics', label: 'Analytics', icon: '📈' },
  ];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="sticky top-0 z-50 bg-gray-950/80 backdrop-blur-xl border-b border-gray-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600
                            flex items-center justify-center shadow-lg shadow-brand-500/30
                            group-hover:shadow-brand-500/50 transition-shadow duration-300">
              <span className="text-white text-lg font-bold">E</span>
            </div>
            <span className="text-lg font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              EmailTracker
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300
                  ${isActive(link.path)
                    ? 'bg-brand-500/15 text-brand-400 shadow-inner'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                  }`}
              >
                <span className="mr-1.5">{link.icon}</span>
                {link.label}
              </Link>
            ))}
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-cyan-500
                              flex items-center justify-center text-xs font-bold text-white">
                {user?.username?.charAt(0).toUpperCase() || 'U'}
              </div>
              <span className="text-sm text-gray-300 font-medium">
                {user?.username || 'User'}
              </span>
            </div>
            <button
              onClick={logout}
              className="px-4 py-1.5 text-sm text-gray-400 hover:text-red-400
                         border border-gray-700 hover:border-red-500/50 rounded-lg
                         transition-all duration-300"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden flex items-center space-x-1 pb-3 overflow-x-auto">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-300
                ${isActive(link.path)
                  ? 'bg-brand-500/15 text-brand-400'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                }`}
            >
              <span className="mr-1">{link.icon}</span>
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
