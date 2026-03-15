/**
 * Public share page: view snippet by id without login (read-only)
 */
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { snippetsAPI } from '../api/api';
import CodeEditor from '../components/CodeEditor';
import './SnippetForm.css';

export default function ShareSnippet() {
  const { id } = useParams();
  const [snippet, setSnippet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    snippetsAPI
      .getPublic(id)
      .then((data) => {
        if (!cancelled) setSnippet(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Snippet not found');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [id]);

  if (loading) return <div className="container"><p>Loading...</p></div>;
  if (error || !snippet) {
    return (
      <div className="container">
        <p className="error-message">{error || 'Snippet not found'}</p>
        <Link to="/">Go to Snippet Manager</Link>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="share-page-header">
        <h1 className="page-title">{snippet.title}</h1>
        <Link to="/login" className="btn btn-primary">
          Login to manage your snippets
        </Link>
      </div>
      <div className="snippet-meta">
        <span className="snippet-lang">{snippet.language}</span>
        {snippet.created_at && (
          <span className="snippet-date">
            Created: {new Date(snippet.created_at).toLocaleDateString()}
          </span>
        )}
      </div>
      {snippet.description && (
        <div className="snippet-description-block">
          <h3>Description</h3>
          <p>{snippet.description}</p>
        </div>
      )}
      <div className="form-group">
        <label>Code</label>
        <CodeEditor
          value={snippet.code}
          onChange={() => {}}
          language={snippet.language}
          readOnly
        />
      </div>
    </div>
  );
}
