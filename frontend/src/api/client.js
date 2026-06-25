const API_BASE = '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data;
}

export const api = {
  login: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  logout: () => request('/auth/logout', { method: 'POST' }),

  me: () => request('/auth/me'),

  getMyTickets: () => request('/tickets?submitter=me'),

  getTickets: (params = {}) => {
    const query = new URLSearchParams();
    if (params.status) query.set('status', params.status);
    if (params.assignee_id) query.set('assignee_id', params.assignee_id);
    const qs = query.toString();
    return request(`/tickets${qs ? `?${qs}` : ''}`);
  },

  getTicket: (id) => request(`/tickets/${id}`),

  createTicket: (data) =>
    request('/tickets', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateStatus: (id, status) =>
    request(`/tickets/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  assignTicket: (id, assignee_id) =>
    request(`/tickets/${id}/assign`, {
      method: 'PATCH',
      body: JSON.stringify({ assignee_id }),
    }),

  addNote: (id, note) =>
    request(`/tickets/${id}/notes`, {
      method: 'POST',
      body: JSON.stringify({ note }),
    }),

  getSummary: () => request('/tickets/summary'),

  getStaff: () => request('/users/staff'),
};
