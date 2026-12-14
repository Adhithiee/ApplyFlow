const API_BASE = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  constructor(message, status, errors = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      payload?.message || `Request failed with status ${response.status}`,
      response.status,
      payload?.errors || null
    );
  }

  return payload;
}

function buildQuery(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== false) {
      searchParams.set(key, String(value));
    }
  });
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
}

export const api = {
  getHealth: () => request('/health'),
  getStats: () => request('/applications/stats'),
  listApplications: (filters) => request(`/applications${buildQuery(filters)}`),
  getApplication: (id) => request(`/applications/${id}`),
  createApplication: (data) =>
    request('/applications', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateApplication: (id, data) =>
    request(`/applications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  deleteApplication: (id) =>
    request(`/applications/${id}`, {
      method: 'DELETE',
    }),
  addInterview: (applicationId, data) =>
    request(`/applications/${applicationId}/interviews`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateInterview: (applicationId, interviewId, data) =>
    request(`/applications/${applicationId}/interviews/${interviewId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  deleteInterview: (applicationId, interviewId) =>
    request(`/applications/${applicationId}/interviews/${interviewId}`, {
      method: 'DELETE',
    }),
};
