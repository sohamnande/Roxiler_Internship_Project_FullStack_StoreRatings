import { useAuth } from '../../contexts/AuthContext';

const Header = () => {
  const { currentUser, logout } = useAuth();

  const handleLogout = () => logout();

  const getDashboardPath = () => {
    const role = currentUser?.role || '';
    return role ? `/${role.toLowerCase()}` : '/login';
  };

  return (
    <header className="bg-indigo-600 text-white shadow-lg">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <a href={getDashboardPath()} className="text-2xl font-bold">
          StoreRating
        </a>

        <nav className="flex items-center space-x-6">
          {currentUser ? (
            <>
              <span className="hidden md:inline">
                Welcome, {currentUser.name || currentUser.email || currentUser.role}
              </span>
              {/* <span className="bg-indigo-700 px-3 py-1 rounded-full text-sm"> */}
                {/* {currentUser.role} */}
              {/* </span> */}
              <button
                onClick={handleLogout}
                className="bg-white text-indigo-600 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <a href="/login" className="hover:underline">
                Login
              </a>
              <a href="/signup" className="hover:underline">
                Sign Up
              </a>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
