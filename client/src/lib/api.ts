// Lead Capture — API client
const API_BASE = import.meta.env.VITE_API_BASE ?? '/api';

async function request(path: string, opts: RequestInit = {}): Promise<Response> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...opts.headers },
    ...opts,
  });
  return res;
}

export const sitesApi = {
  list: () => request('/api/sites').then((r) => r.json()),
  create: (body: any) => request('/api/sites', { method: 'POST', body: JSON.stringify(body) }).then((r) => r.json()),
  get: (id: string) => request(`/api/sites/${id}`).then((r) => r.json()),
};

export const leadsApi = {
  list: (params?: { siteId?: string; q?: string; limit?: number; offset?: number }) => {
    const search = new URLSearchParams();
    if (params?.siteId) search.set('siteId', params.siteId);
    if (params?.q) search.set('q', params.q);
    if (params?.limit) search.set('limit', String(params.limit));
    if (params?.offset) search.set('offset', String(params.offset));
    return request(`/api/leads?${search}`).then((r) => r.json());
  },
  get: (id: string) => request(`/api/leads/${id}`).then((r) => r.json()),
  create: (body: any) => request('/api/leads', { method: 'POST', body: JSON.stringify(body) }).then((r) => r.json()),
  delete: (id: string) => request(`/api/leads/${id}`, { method: 'DELETE' }).then((r) => r.json()),
  export: (siteId?: string) => {
    const search = new URLSearchParams();
    if (siteId) search.set('siteId', siteId);
    return fetch(`${API_BASE}/api/leads/export?${search}`);
  },
};

export const statsApi = {
  get: (siteId?: string) => {
    const search = new URLSearchParams();
    if (siteId) search.set('siteId', siteId);
    return request(`/api/stats?${search}`).then((r) => r.json());
  },
};

export type Site = {
  id: string;
  name: string;
  domain: string;
  widgetId: string;
  primaryColor: string;
  accentColor: string;
  createdAt: string;
};

export type Lead = {
  id: string;
  siteId: string;
  name: string;
  email: string;
  phone?: string;
  message?: string;
  sourceUrl?: string;
  userAgent?: string;
  createdAt: string;
};

export type Stats = {
  total: number;
  today: number;
  thisWeek: number;
  daily: Array<{ day: string; c: number }>;
};
