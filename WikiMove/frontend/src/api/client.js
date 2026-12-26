const API_BASE = '/api';

export function getStoredToken() {
  return localStorage.getItem('wikimove_token') || '';
}

export function setStoredToken(token) {
  if (token) localStorage.setItem('wikimove_token', token);
  else localStorage.removeItem('wikimove_token');
}

export async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed with status ${res.status}`);
    err.statusCode = res.status;
    err.details = data.details;
    throw err;
  }
  return data;
}

export const api = {
  login: (email, password) =>
    apiRequest('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  me: () => apiRequest('/auth/me'),
  users: () => apiRequest('/auth/users'),
  dashboard: (dataSource = '') =>
    apiRequest(`/reporting/dashboard${dataSource ? `?dataSource=${encodeURIComponent(dataSource)}` : ''}`),
  settings: () => apiRequest('/reporting/settings'),
  updateSetting: (key, value) =>
    apiRequest(`/reporting/settings/${encodeURIComponent(key)}`, {
      method: 'PATCH',
      body: JSON.stringify({ value }),
    }),
  exportSnapshot: () => apiRequest('/reporting/export'),

  pages: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    });
    return apiRequest(`/pages?${qs.toString()}`);
  },
  pageCategories: () => apiRequest('/pages/categories'),
  pageDetail: (id) => apiRequest(`/pages/${id}`),
  updatePage: (id, payload) =>
    apiRequest(`/pages/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  transitionPage: (id, targetStatus, reason = '') =>
    apiRequest(`/pages/${id}/transition`, {
      method: 'POST',
      body: JSON.stringify({ targetStatus, reason }),
    }),

  importBatches: () => apiRequest('/import/batches'),
  importPages: (format, filename, payload) =>
    apiRequest('/import', { method: 'POST', body: JSON.stringify({ format, filename, payload }) }),

  teams: () => apiRequest('/teams'),
  assignOwnership: (pageId, payload) =>
    apiRequest(`/teams/assign/${pageId}`, { method: 'POST', body: JSON.stringify(payload) }),
  bulkAssign: (payload) =>
    apiRequest('/teams/bulk-assign', { method: 'POST', body: JSON.stringify(payload) }),

  triageRules: () => apiRequest('/triage/rules'),
  updateTriageRule: (id, payload) =>
    apiRequest(`/triage/rules/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  triageQueue: (params = {}) => {
    const qs = new URLSearchParams(params);
    return apiRequest(`/triage/queue?${qs.toString()}`);
  },
  triageRecommend: (pageId) => apiRequest(`/triage/recommend/${pageId}`),
  startReview: (pageId) => apiRequest(`/triage/start-review/${pageId}`, { method: 'POST' }),
  submitTriage: (pageId, payload) =>
    apiRequest(`/triage/decide/${pageId}`, { method: 'POST', body: JSON.stringify(payload) }),
  reviewDecision: (decisionId, payload) =>
    apiRequest(`/triage/decisions/${decisionId}/review`, { method: 'POST', body: JSON.stringify(payload) }),
  executeDisposition: (pageId) =>
    apiRequest(`/triage/execute-disposition/${pageId}`, { method: 'POST' }),
  addComment: (pageId, comments) =>
    apiRequest(`/triage/comments/${pageId}`, { method: 'POST', body: JSON.stringify({ comments }) }),

  migrationJobs: (status = '') =>
    apiRequest(`/migration/jobs${status ? `?status=${encodeURIComponent(status)}` : ''}`),
  adapterHealth: () => apiRequest('/migration/adapter-health'),
  targetStore: () => apiRequest('/migration/target-store'),
  queuePage: (pageId) => apiRequest(`/migration/queue/${pageId}`, { method: 'POST' }),
  queueApproved: () => apiRequest('/migration/queue-approved', { method: 'POST' }),
  runJob: (jobId, simulateFailure = false) =>
    apiRequest(`/migration/run/${jobId}`, {
      method: 'POST',
      body: JSON.stringify({ simulateFailure }),
    }),
  runQueuedJobs: () => apiRequest('/migration/run-queued', { method: 'POST' }),

  links: (params = {}) => {
    const qs = new URLSearchParams(params);
    return apiRequest(`/links?${qs.toString()}`);
  },
  scanLinks: () => apiRequest('/links/scan', { method: 'POST' }),
  repairLink: (linkId, payload) =>
    apiRequest(`/links/${linkId}/repair`, { method: 'POST', body: JSON.stringify(payload) }),

  risks: () => apiRequest('/risks'),
  createRisk: (payload) =>
    apiRequest('/risks', { method: 'POST', body: JSON.stringify(payload) }),
  updateRisk: (id, payload) =>
    apiRequest(`/risks/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  createIssue: (payload) =>
    apiRequest('/risks/issues', { method: 'POST', body: JSON.stringify(payload) }),
  updateIssue: (id, payload) =>
    apiRequest(`/risks/issues/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  updateFallbackMilestone: (id, payload) =>
    apiRequest(`/risks/fallback-milestones/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  auditLogs: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.set(k, String(v));
    });
    return apiRequest(`/audit?${qs.toString()}`);
  },
};
