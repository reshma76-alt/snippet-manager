/**
 * View Snippet: full details with CodeMirror (read-only) and share link
 */
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { snippetsAPI } from '../api/api';
import CodeEditor from '../components/CodeEditor';
import './SnippetForm.css';

export default function ViewSnippet() {
  const { id } = useParams();
  const [snippet, setSnippet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    snippetsAPI
      .get(id)
      .then((data) => {
        if (!cancelled) setSnippet(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load snippet');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [id]);

  const shareUrl = snippet
    ? `${window.location.origin}/share/${snippet.id}`
    : '';

  const copyShareLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const parseTags = (tags) => {
    if (!tags) return [];
    if (Array.isArray(tags)) return tags;
    try {
      const t = JSON.parse(tags);
      return Array.isArray(t) ? t : [];
    } catch {
      return [];
    }
  };

  const toggleFavorite = async () => {
    try {
      await snippetsAPI.update(id, { is_favorite: !snippet.is_favorite });
      setSnippet((s) => ({ ...s, is_favorite: s.is_favorite ? 0 : 1 }));
    } catch {
      // ignore
    }
  };

  if (loading) return <div className="container"><p>Loading...</p></div>;
  if (error || !snippet) return <div className="container"><p className="error-message">{error || 'Snippet not found'}</p><Link to="/">Back to Dashboard</Link></div>;

  const tags = parseTags(snippet.tags);

  return (
    <div className="container">
      <div className="snippet-view-header">
        <h1 className="page-title">{snippet.title}</h1>
        <div className="snippet-view-actions">
          <button
            type="button"
            className={`btn btn-secondary ${snippet.is_favorite ? 'starred' : ''}`}
            onClick={toggleFavorite}
            title={snippet.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            ★ {snippet.is_favorite ? ' Favorited' : ' Add to favorites'}
          </button>
          <Link to={`/snippets/${id}/edit`} className="btn btn-primary">
            Edit
          </Link>
          <Link to="/" className="btn btn-secondary">
            Dashboard
          </Link>
        </div>
      </div>
      <div className="snippet-meta">
        <span className="snippet-lang">{snippet.language}</span>
        {snippet.created_at && (
          <span className="snippet-date">
            Created: {new Date(snippet.created_at).toLocaleDateString()}
          </span>
        )}
        {tags.length > 0 && (
          <div className="snippet-meta-tags">
            {tags.map((t) => (
              <span key={t} className="tag-chip">{t}</span>
            ))}
          </div>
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
      <div className="share-section">
        <h3>Share</h3>
        <p>Anyone with this link can view the snippet (read-only).</p>
        <div className="share-link-row">
          <input
            type="text"
            readOnly
            value={shareUrl}
            className="share-input"
          />
          <button type="button" className="btn btn-secondary" onClick={copyShareLink}>
            {copied ? 'Copied!' : 'Copy link'}
          </button>
        </div>
      </div>
    </div>
  );
}
