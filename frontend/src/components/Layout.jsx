import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = ({ children }) => {
  const { user, logout, isLibrarian } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard', roles: ['ADMIN', 'LIBRARIAN'] },
    { path: '/books', label: 'Books', roles: ['ADMIN', 'LIBRARIAN', 'MEMBER'] },
    { path: '/members', label: 'Members', roles: ['ADMIN', 'LIBRARIAN'] },
    { path: '/loans', label: 'Loans', roles: ['ADMIN', 'LIBRARIAN'] },
    { path: '/fines', label: 'Fines', roles: ['ADMIN', 'LIBRARIAN'] },
    { path: '/reservations', label: 'Reservations', roles: ['ADMIN', 'LIBRARIAN', 'MEMBER'] },
    { path: '/reports', label: 'Reports', roles: ['ADMIN', 'LIBRARIAN'] },
    { path: '/my-loans', label: 'My Loans', roles: ['MEMBER'] },
    { path: '/my-fines', label: 'My Fines', roles: ['MEMBER'] },
  ];

  const filteredLinks = navLinks.filter((link) =>
    link.roles.includes(user?.role)
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <Link to="/" className="text-2xl font-bold text-primary-600">
                  📚 Library
                </Link>
              </div>
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                {filteredLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                      location.pathname === link.path
                        ? 'border-primary-500 text-gray-900'
                        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link
                to="/profile"
                className="text-sm text-gray-700 hover:text-primary-600 transition-colors flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span className="font-medium">{user?.name}</span>
                <span className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded-full">
                  {user?.role}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                className="btn btn-secondary text-sm flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
};

export default Layout;
