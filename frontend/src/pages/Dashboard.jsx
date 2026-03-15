/**
 * Dashboard: Snipit-style — collections sidebar, favorites, tags, quick search
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { snippetsAPI, collectionsAPI } from '../api/api';
import './Dashboard.css';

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

export default function Dashboard() {
  const [snippets, setSnippets] = useState([]);
  const [collections, setCollections] = useState([]);
  const [search, setSearch] = useState('');
  const [language, setLanguage] = useState('');
  const [collectionId, setCollectionId] = useState('');
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const [tagFilter, setTagFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newCollectionName, setNewCollectionName] = useState('');
  const [creatingCollection, setCreatingCollection] = useState(false);

  const fetchCollections = async () => {
    try {
      const data = await collectionsAPI.list();
      setCollections(data);
    } catch {
      setCollections([]);
    }
  };

  const fetchSnippets = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (language) params.language = language;
      if (collectionId) params.collection_id = collectionId;
      if (favoriteOnly) params.favorite = '1';
      if (tagFilter.trim()) params.tag = tagFilter.trim();
      const data = await snippetsAPI.list(params);
      setSnippets(data);
    } catch (err) {
      setError(err.message || 'Failed to load snippets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollections();
  }, []);

  useEffect(() => {
    fetchSnippets();
  }, [language, collectionId, favoriteOnly, tagFilter]);

  const handleSearch = (e) => {
    e?.preventDefault();
    fetchSnippets();
  };

  const handleCreateCollection = async (e) => {
    e.preventDefault();
    if (!newCollectionName.trim()) return;
    setCreatingCollection(true);
    try {
      await collectionsAPI.create(newCollectionName.trim());
      setNewCollectionName('');
      fetchCollections();
    } catch (err) {
      alert(err.message || 'Failed to create collection');
    } finally {
      setCreatingCollection(false);
    }
  };

  const handleToggleFavorite = async (snippet, e) => {
    e.preventDefault();
    try {
      await snippetsAPI.update(snippet.id, { is_favorite: !snippet.is_favorite });
      setSnippets((prev) =>
        prev.map((s) =>
          s.id === snippet.id ? { ...s, is_favorite: s.is_favorite ? 0 : 1 } : s
        )
      );
    } catch {
      alert('Failed to update favorite');
    }
  };

  const handleDelete = async (id, e) => {
    e.preventDefault();
    if (!window.confirm('Delete this snippet?')) return;
    try {
      await snippetsAPI.delete(id);
      setSnippets((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      alert(err.message || 'Delete failed');
    }
  };

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <h3 className="sidebar-title">Collections</h3>
        <form onSubmit={handleCreateCollection} className="sidebar-new-collection">
          <input
            type="text"
            placeholder="New collection..."
            value={newCollectionName}
            onChange={(e) => setNewCollectionName(e.target.value)}
            className="sidebar-input"
          />
          <button type="submit" className="btn btn-primary btn-sm" disabled={creatingCollection}>
            Add
          </button>
        </form>
        <ul className="collection-list">
          <li>
            <button
              type="button"
              className={`collection-item ${!collectionId ? 'active' : ''}`}
              onClick={() => setCollectionId('')}
            >
              All Snippets
            </button>
          </li>
          <li>
            <button
              type="button"
              className={`collection-item ${favoriteOnly ? 'active' : ''}`}
              onClick={() => setFavoriteOnly((f) => !f)}
            >
              ⭐ Favorites
            </button>
          </li>
          {collections.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                className={`collection-item ${collectionId === String(c.id) ? 'active' : ''}`}
                onClick={() => setCollectionId(String(c.id))}
              >
                {c.name}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <div className="dashboard-main container">
        <div className="dashboard-header">
          <h1 className="page-title">My Snippets</h1>
          <Link to="/snippets/new" className="btn btn-primary">
            + New Snippet
          </Link>
        </div>

        <form className="search-bar" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search by title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          <input
            type="text"
            placeholder="Filter by tag"
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            className="tag-filter-input"
          />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="language-filter"
          >
            <option value="">All languages</option>
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
          <button type="submit" className="btn btn-secondary">
            Search
          </button>
        </form>

        {error && <p className="error-message">{error}</p>}
        {loading ? (
          <p className="dashboard-loading">Loading snippets...</p>
        ) : snippets.length === 0 ? (
          <div className="empty-state">
            <p>No snippets yet. Create your first one or try changing filters.</p>
            <Link to="/snippets/new" className="btn btn-primary">
              Create Snippet
            </Link>
          </div>
        ) : (
          <ul className="snippet-list">
            {snippets.map((s) => (
              <li key={s.id} className="snippet-card">
                <div className="snippet-card-main">
                  <div className="snippet-card-head">
                    <Link to={`/snippets/${s.id}`} className="snippet-title">
                      {s.title}
                    </Link>
                    <button
                      type="button"
                      className={`star-btn ${s.is_favorite ? 'starred' : ''}`}
                      onClick={(e) => handleToggleFavorite(s, e)}
                      title={s.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
                      aria-label="Toggle favorite"
                    >
                      ★
                    </button>
                  </div>
                  <span className="snippet-lang">{s.language}</span>
                  {parseTags(s.tags).length > 0 && (
                    <div className="snippet-tags">
                      {parseTags(s.tags).map((t) => (
                        <span
                          key={t}
                          className="tag-chip"
                          onClick={() => setTagFilter(t)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(ev) => ev.key === 'Enter' && setTagFilter(t)}
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                  {s.description && (
                    <p className="snippet-desc">
                      {s.description.slice(0, 100)}
                      {s.description.length > 100 ? '...' : ''}
                    </p>
                  )}
                  <pre className="snippet-preview">{s.code_preview || s.code?.slice(0, 150)}...</pre>
                </div>
                <div className="snippet-actions">
                  <Link to={`/snippets/${s.id}`} className="btn btn-secondary btn-sm">
                    View
                  </Link>
                  <Link to={`/snippets/${s.id}/edit`} className="btn btn-secondary btn-sm">
                    Edit
                  </Link>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={(e) => handleDelete(s.id, e)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
