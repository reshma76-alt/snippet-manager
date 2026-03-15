/**
 * Edit Snippet: same as create with collection, favorite, tags (Snipit-style)
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { snippetsAPI, collectionsAPI } from '../api/api';
import CodeEditor from '../components/CodeEditor';
import './SnippetForm.css';

const LANGUAGES = ['javascript', 'python', 'java', 'cpp', 'c', 'plaintext'];

function parseTags(tags) {
  if (!tags) return [];
  if (Array.isArray(tags)) return tags;
  try {
    const t = JSON.parse(tags);
    return Array.isArray(t) ? t : [];
  } catch {
    return [];
  }
}

export default function EditSnippet() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [description, setDescription] = useState('');
  const [code, setCode] = useState('');
  const [collectionId, setCollectionId] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [tagsStr, setTagsStr] = useState('');
  const [collections, setCollections] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState('');

  useEffect(() => {
    collectionsAPI.list().then(setCollections).catch(() => setCollections([]));
  }, []);

  useEffect(() => {
    let cancelled = false;
    snippetsAPI
      .get(id)
      .then((data) => {
        if (!cancelled) {
          setTitle(data.title || '');
          setLanguage(data.language || 'javascript');
          setDescription(data.description || '');
          setCode(data.code || '');
          setCollectionId(data.collection_id ? String(data.collection_id) : '');
          setIsFavorite(!!data.is_favorite);
          setTagsStr(parseTags(data.tags).join(', '));
        }
      })
      .catch((err) => {
        if (!cancelled) setFetchError(err.message || 'Failed to load snippet');
      });
    return () => { cancelled = true; };
  }, [id]);

  const tags = tagsStr.split(',').map((t) => t.trim()).filter(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await snippetsAPI.update(id, {
        title,
        language,
        description,
        code,
        collection_id: collectionId || null,
        is_favorite: isFavorite,
        tags: tags.length ? tags : null,
      });
      navigate(`/snippets/${id}`, { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to update snippet');
    } finally {
      setLoading(false);
    }
  };

  if (fetchError) {
    return (
      <div className="container">
        <p className="error-message">{fetchError}</p>
        <Link to="/">Back to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="page-title">Edit Snippet</h1>
      <form onSubmit={handleSubmit} className="snippet-form">
        <div className="form-group">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="Snippet title"
          />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="language">Programming Language</label>
            <select id="language" value={language} onChange={(e) => setLanguage(e.target.value)}>
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="collection">Collection</label>
            <select
              id="collection"
              value={collectionId}
              onChange={(e) => setCollectionId(e.target.value)}
            >
              <option value="">None</option>
              {collections.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="tags">Tags (comma-separated)</label>
          <input
            id="tags"
            type="text"
            value={tagsStr}
            onChange={(e) => setTagsStr(e.target.value)}
            placeholder="e.g. utility, helpers, react"
          />
        </div>
        <div className="form-group form-group-inline">
          <label>
            <input
              type="checkbox"
              checked={isFavorite}
              onChange={(e) => setIsFavorite(e.target.checked)}
            />
            {' '}⭐ Favorite
          </label>
        </div>
        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What does this snippet do?"
          />
        </div>
        <div className="form-group">
          <label>Code</label>
          <CodeEditor value={code} onChange={setCode} language={language} />
        </div>
        {error && <p className="error-message">{error}</p>}
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving...' : 'Save changes'}
          </button>
          <Link to={`/snippets/${id}`} className="btn btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
