/**
 * API client for Snippet Manager backend
 * Base URL can be overridden via VITE_API_URL (e.g. for Vercel -> Render)
 */
const BASE = import.meta.env.VITE_API_URL || '/api';

function getToken() {
  return localStorage.getItem('token');
}

async function request(path, options = {}) {
  const url = path.startsWith('http') ? path : `${BASE}${path}`;
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || res.statusText || 'Request failed');
  }
  return data;
}
export const aiAPI = {
  explainSnippet: (id) =>
    request(`/snippets/${id}/explain`, { method: 'POST' }),
};

export const authAPI = {
  register: (name, email, password) =>
    request('/register', { method: 'POST', body: JSON.stringify({ name, email, password }) }),
  login: (email, password) =>
    request('/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
};

export const snippetsAPI = {
  list: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/snippets${q ? `?${q}` : ''}`);
  },
  get: (id) => request(`/snippets/${id}`),
  getPublic: (id) => request(`/snippets/share/${id}`),
  create: (body) => request('/snippets', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/snippets/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id) => request(`/snippets/${id}`, { method: 'DELETE' }),
};

export const collectionsAPI = {
  list: () => request('/collections'),
  create: (name) => request('/collections', { method: 'POST', body: JSON.stringify({ name }) }),
  update: (id, name) => request(`/collections/${id}`, { method: 'PUT', body: JSON.stringify({ name }) }),
  delete: (id) => request(`/collections/${id}`, { method: 'DELETE' }),
};
