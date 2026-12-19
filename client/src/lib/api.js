const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function request(path) {
  const res = await fetch(`${API_BASE}${path}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function fetchStores() {
  return request('/api/stores');
}

export function fetchSearchTabs({ q, stores = [] }) {
  const params = new URLSearchParams();
  params.set('q', q.trim());
  if (stores.length > 0) params.set('stores', stores.join(','));
  return request(`/api/search-links?${params.toString()}`);
}
