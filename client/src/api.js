const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.error || 'Une erreur est survenue.');
  }

  return data;
}

export function fetchTasks(status) {
  const query = status && status !== 'all' ? `?status=${status}` : '';
  return request(`/tasks${query}`);
}

export function createTask(payload) {
  return request('/tasks', { method: 'POST', body: JSON.stringify(payload) });
}

export function completeTask(id) {
  return request(`/tasks/${id}/complete`, { method: 'POST' });
}

export function deleteTask(id) {
  return request(`/tasks/${id}`, { method: 'DELETE' });
}
