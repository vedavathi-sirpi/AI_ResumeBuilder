import React, { useState } from 'react';
import { Link, useNavigate, NavLink } from 'react-router-dom';
import { FiMenu, FiX, FiLogOut, FiUser } from 'react-icons/fi';
import { useAuthStore } from '../store/store';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout, accessToken } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50 shadow-sm">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">RB</span>
          </div>
          <span className="text-xl font-bold text-gray-900 dark:text-white hidden sm:inline">
            Resume Builder
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `font-medium ${isActive ? 'text-blue-600' : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'}`
            }
          >
            Home
          </NavLink>

          {accessToken ? (
            <>
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `font-medium ${isActive ? 'text-blue-600' : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'}`
                }
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/editor/new"
                className={({ isActive }) =>
                  `font-medium ${isActive ? 'text-blue-600' : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'}`
                }
              >
                Create Resume
              </NavLink>
              <NavLink
                to="/ats-analyzer"
                className={({ isActive }) =>
                  `font-medium ${isActive ? 'text-blue-600' : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'}`
                }
              >
                ATS Analyzer
              </NavLink>

              <div className="flex items-center gap-4 pl-4 border-l border-gray-200 dark:border-gray-800">
                <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                  <FiUser className="text-blue-600 w-5 h-5 shrink-0" />
                  <span className="text-sm font-medium truncate max-w-[120px]">{user?.firstName}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-2 text-red-600 hover:text-red-700 font-medium transition-colors"
                >
                  <FiLogOut className="w-4 h-4 shrink-0" />
                  <span>Logout</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 font-medium transition-colors"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 font-medium transition-all shadow-sm"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden flex items-center justify-center p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none transition-colors"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <FiX className="w-6 h-6 shrink-0" /> : <FiMenu className="w-6 h-6 shrink-0" />}
        </button>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 flex flex-col gap-4 shadow-inner">
          <NavLink to="/" className={({ isActive }) => `font-medium py-1 ${isActive ? 'text-blue-600' : 'text-gray-900 dark:text-white'}`}>
            Home
          </NavLink>

          {accessToken ? (
            <>
              <NavLink to="/dashboard" className={({ isActive }) => `font-medium py-1 ${isActive ? 'text-blue-600' : 'text-gray-900 dark:text-white'}`}>
                Dashboard
              </NavLink>
              <NavLink to="/editor/new" className={({ isActive }) => `font-medium py-1 ${isActive ? 'text-blue-600' : 'text-gray-900 dark:text-white'}`}>
                Create Resume
              </NavLink>
              <NavLink to="/ats-analyzer" className={({ isActive }) => `font-medium py-1 ${isActive ? 'text-blue-600' : 'text-gray-900 dark:text-white'}`}>
                ATS Analyzer
              </NavLink>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-left text-red-600 hover:text-red-700 font-medium transition-colors py-2 border-t border-gray-100 dark:border-gray-800 mt-2"
              >
                <FiLogOut className="w-5 h-5 shrink-0" />
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={({ isActive }) => `font-medium py-1 ${isActive ? 'text-blue-600' : 'text-gray-900 dark:text-white'}`}>
                Login
              </NavLink>
              <NavLink to="/signup" className={({ isActive }) => `font-medium py-1 ${isActive ? 'text-blue-600' : 'text-blue-600'}`}>
                Sign Up
              </NavLink>
            </>
          )}
        </div>
      )}
    </header>
  );
}
