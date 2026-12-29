const RAW_API = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const API_BASE = RAW_API ? `${RAW_API}/api` : '/api';

export function resolveApiUrl(path = '') {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return RAW_API ? `${RAW_API}${path.startsWith('/') ? path : `/${path}`}` : path;
}

export function getToken() {
  return localStorage.getItem('unipod_token');
}

export function setToken(token) {
  if (token) {
    localStorage.setItem('unipod_token', token);
  } else {
    localStorage.removeItem('unipod_token');
  }
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = { ...(options.headers || {}) };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (res.status === 401) {
    setToken(null);
  }
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const msg = (data && data.message) || `Erreur HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

export const api = {
  // Auth
  login: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => request('/auth/me'),
  changePassword: (currentPassword, newPassword) =>
    request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  // Dashboard & Projects
  getDashboard: () => request('/dashboard'),
  getProjects: () => request('/projects'),
  getProjectByCode: (code) => request(`/projects/${code}`),
  createProject: (payload) =>
    request('/projects', { method: 'POST', body: JSON.stringify(payload) }),
  updateProject: (code, payload) =>
    request(`/projects/${code}`, { method: 'PUT', body: JSON.stringify(payload) }),
  toggleProjectActive: (code, active) =>
    request(`/projects/${code}/active?active=${active}`, { method: 'PATCH' }),
  addExercise: (code, payload) =>
    request(`/projects/${code}/exercises`, { method: 'POST', body: JSON.stringify(payload) }),
  updateExercise: (code, exerciseId, payload) =>
    request(`/projects/${code}/exercises/${exerciseId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteExercise: (code, exerciseId) =>
    request(`/projects/${code}/exercises/${exerciseId}`, { method: 'DELETE' }),
  uploadProjectMedia: (code, kind, file) => {
    const fd = new FormData();
    fd.append('file', file);
    return request(`/projects/${code}/media?kind=${encodeURIComponent(kind)}`, {
      method: 'POST',
      body: fd,
    });
  },

  // Announcements
  getAnnouncements: () => request('/announcements'),
  createAnnouncement: (payload) =>
    request('/announcements', { method: 'POST', body: JSON.stringify(payload) }),
  updateAnnouncement: (id, payload) =>
    request(`/announcements/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteAnnouncement: (id) =>
    request(`/announcements/${id}`, { method: 'DELETE' }),

  // Participants
  getParticipants: () => request('/participants'),
  createParticipant: (payload) =>
    request('/participants', { method: 'POST', body: JSON.stringify(payload) }),
  updateParticipant: (id, payload) =>
    request(`/participants/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteParticipant: (id) =>
    request(`/participants/${id}`, { method: 'DELETE' }),
  assignChief: (id) =>
    request(`/participants/${id}/assign-chief`, { method: 'POST' }),
  removeChief: (id) =>
    request(`/participants/${id}/remove-chief`, { method: 'POST' }),
  changeParticipantGroup: (id, projectCode) =>
    request(`/participants/${id}/group`, {
      method: 'PATCH',
      body: JSON.stringify({ projectCode: projectCode || '' }),
    }),
  autoBalance: () =>
    request('/participants/auto-balance', { method: 'POST' }),
  importCsv: (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return request('/participants/import-csv', { method: 'POST', body: fd });
  },

  // Daily Reports & Blockers
  getProjectReports: (projectId) => request(`/projects/${projectId}/reports`),
  saveDailyReport: (payload) =>
    request('/reports', { method: 'POST', body: JSON.stringify(payload) }),
  toggleBlocker: (blockerId) =>
    request(`/blockers/${blockerId}/toggle`, { method: 'PATCH' }),
  uploadReportAttachment: (reportId, file, caption = '') => {
    const fd = new FormData();
    fd.append('file', file);
    if (caption) fd.append('caption', caption);
    return request(`/reports/${reportId}/attachments`, { method: 'POST', body: fd });
  },
  deleteAttachment: (attachmentId) =>
    request(`/attachments/${attachmentId}`, { method: 'DELETE' }),

  // Scientific Reports
  getScientificReport: (projectCode) => request(`/scientific-reports/${projectCode}`),
  prefillScientificReport: (projectCode) =>
    request(`/scientific-reports/${projectCode}/prefill`, { method: 'POST' }),
  updateScientificReport: (projectCode, payload) =>
    request(`/scientific-reports/${projectCode}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  uploadScientificAttachment: (projectCode, file, caption = '') => {
    const fd = new FormData();
    fd.append('file', file);
    if (caption) fd.append('caption', caption);
    return request(`/scientific-reports/${projectCode}/attachments`, {
      method: 'POST',
      body: fd,
    });
  },

  // Public
  getPublicProjects: () => request('/public/projects'),
  getPublicOverview: () => request('/public/overview'),
  getPublicCatalog: () => request('/public/catalog'),
  getPublicProject: (projectCode) => request(`/public/projects/${projectCode}`),
  getPublicAnnouncements: () => request('/public/announcements'),
};
