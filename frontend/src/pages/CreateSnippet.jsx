/**
 * Create Snippet: title, language, description, code, collection, favorite, tags (Snipit-style)
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { snippetsAPI, collectionsAPI } from '../api/api';
import CodeEditor from '../components/CodeEditor';
import './SnippetForm.css';


const LANGUAGES = ['javascript', 'python', 'java', 'cpp', 'c', 'plaintext'];
import { aiAPI } from '../api/api';
const [aiLoading, setAiLoading] = useState(false);
const [aiText, setAiText] = useState('');
const [aiError, setAiError] = useState('');
const explainWithAI = async () => {
  setAiError('');
  setAiText('');
  setAiLoading(true);
  try {
    const data = await aiAPI.explainSnippet(id);
    setAiText(data.explanation || '');
  } catch (err) {
    setAiError(err.message || 'Failed to get AI explanation');
  } finally {
    setAiLoading(false);
  }
};
export default function CreateSnippet() {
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
  const navigate = useNavigate();

  useEffect(() => {
    collectionsAPI.list().then(setCollections).catch(() => setCollections([]));
  }, []);

  const tags = tagsStr.split(',').map((t) => t.trim()).filter(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        title,
        language,
        description,
        code,
        collection_id: collectionId || null,
        is_favorite: isFavorite,
        tags: tags.length ? tags : null,
      };
      const snippet = await snippetsAPI.create(payload);
      navigate(`/snippets/${snippet.id}`, { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to create snippet');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1 className="page-title">New Snippet</h1>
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
            <select
              id="language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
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
            {' '}⭐ Add to favorites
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
            {loading ? 'Creating...' : 'Create Snippet'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
            Cancel
          </button>
          <button
  type="button"
  className="btn btn-secondary"
  onClick={explainWithAI}
  disabled={aiLoading}
>
  {aiLoading ? 'Explaining…' : 'Explain with AI'}
</button>
{aiError && <p className="error-message">{aiError}</p>}
{aiText && (
  <div className="ai-explain-block">
    <h3>AI Explanation</h3>
    <p style={{ whiteSpace: 'pre-wrap' }}>{aiText}</p>
  </div>
)}
        </div>
      </form>
    </div>
  );
}
