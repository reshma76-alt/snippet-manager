/**
 * Main app: theme state, layout, and route definitions
 */
import { useState, useMemo } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CreateSnippet from './pages/CreateSnippet';
import ViewSnippet from './pages/ViewSnippet';
import EditSnippet from './pages/EditSnippet';
import ShareSnippet from './pages/ShareSnippet';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="container" style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function AppContent() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  useMemo(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  return (
    <ThemeProvider theme={theme}>
    <Layout theme={theme} toggleTheme={toggleTheme}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/share/:id" element={<ShareSnippet />} />
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/snippets/new"
          element={
            <PrivateRoute>
              <CreateSnippet />
            </PrivateRoute>
          }
        />
        <Route
          path="/snippets/:id"
          element={
            <PrivateRoute>
              <ViewSnippet />
            </PrivateRoute>
          }
        />
        <Route
          path="/snippets/:id/edit"
          element={
            <PrivateRoute>
              <EditSnippet />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
    </ThemeProvider>
  );
}

function App() {
  return <AppContent />;
}

export default App;
