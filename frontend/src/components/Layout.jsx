/**
 * App layout: header with nav, theme toggle, and main content area
 */
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

export default function Layout({ children, theme, toggleTheme }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="layout">
      <header className="header">
        <div className="header-inner container">
          <Link to="/" className="logo">
            Snippet Manager
          </Link>
          <nav className="nav">
            {user ? (
              <>
                <Link to="/">Dashboard</Link>
                <Link to="/snippets/new">New Snippet</Link>
                <button type="button" className="theme-btn" onClick={toggleTheme} aria-label="Toggle theme">
                  {theme === 'dark' ? '☀️' : '🌙'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login">Login</Link>
                <Link to="/register">Register</Link>
                <button type="button" className="theme-btn" onClick={toggleTheme} aria-label="Toggle theme">
                  {theme === 'dark' ? '☀️' : '🌙'}
                </button>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="main">{children}</main>
    </div>
  );
}
