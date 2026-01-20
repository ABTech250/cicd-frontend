const BASE = import.meta.env.VITE_API_BASE_URL || '';

async function handle(res) {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  // Some DELETE endpoints return no content
  const contentType = res.headers.get('Content-Type') || '';
  if (res.status === 204 || !contentType.includes('application/json')) {
    return null;
  }
  return res.json();
}

export const getTasks = () => fetch(`${BASE}/api/tasks`).then(handle);

export const createTask = (data) =>
  fetch(`${BASE}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handle);

export const updateTask = (id, data) =>
  fetch(`${BASE}/api/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handle);

export const toggleTask = (id) =>
  fetch(`${BASE}/api/tasks/${id}/toggle`, {
    method: 'PATCH'
  }).then(handle);

export const deleteTask = (id) =>
  fetch(`${BASE}/api/tasks/${id}`, {
    method: 'DELETE'
  }).then(handle);
