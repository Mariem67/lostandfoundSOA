// all API calls go here
// the frontend only talks to the gateway, never directly to the services

const BASE = '/api';

function getToken() {
  return localStorage.getItem('token');
}

function authHeaders() {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${getToken()}`,
  };
}

// ── auth ──────────────────────────────────────────────────────────────────────

export async function register(name: string, email: string, password: string) {
  const res = await fetch(`${BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
  return res.json();
}

export async function login(email: string, password: string) {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return res.json();
}

// ── items ─────────────────────────────────────────────────────────────────────

export async function getItems(type: string) {
  const res = await fetch(`${BASE}/items?type=${type}`);
  return res.json();
}

export async function postItem(data: {
  type: string;
  name: string;
  location: string;
  contact: string;
}) {
  const res = await fetch(`${BASE}/items`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function claimItem(itemId: string) {
  const res = await fetch(`${BASE}/items/${itemId}/claim`, {
    method: 'POST',
    headers: authHeaders(),
  });
  return res.json();
}

export async function getActivity(limit = 10) {
  const res = await fetch(`${BASE}/activity?limit=${limit}`);
  return res.json();
}

export async function getStats() {
  const res = await fetch(`${BASE}/activity/stats`);
  return res.json();
}

export async function deleteItem(itemId: string) {
  const res = await fetch(`${BASE}/items/${itemId}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  return res.json();
}
