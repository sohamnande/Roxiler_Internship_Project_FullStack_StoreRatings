// src/services/adminStoreApi.js
const API_BASE = 'http://localhost:3000/api/admin';

function getToken() {
  return localStorage.getItem('token');
}

export async function fetchAdminStores(filters = {}) {
  const token = getToken();
  if (!token) throw new Error('Unauthorized: No token found');

  let url = new URL(`${API_BASE}/stores`);
  Object.entries(filters).forEach(([key, value]) => {
    if (value) url.searchParams.append(key, value);
  });

  const response = await fetch(url, {
    headers: { 
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'Failed to fetch admin stores');
  }

  return await response.json();
}

export async function createStore(storeData) {
  const token = getToken();
  if (!token) throw new Error('Unauthorized: No token found');

  const response = await fetch(`${API_BASE}/stores`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(storeData)
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'Failed to create store');
  }

  return await response.json();
}

export async function updateStore(storeId, storeData) {
  const token = getToken();
  if (!token) throw new Error('Unauthorized: No token found');

  const response = await fetch(`${API_BASE}/stores/${storeId}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(storeData)
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'Failed to update store');
  }

  return await response.json();
}

export async function deleteStore(storeId) {
  const token = getToken();
  if (!token) throw new Error('Unauthorized: No token found');

  const response = await fetch(`${API_BASE}/stores/${storeId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'Failed to delete store');
  }

  return await response.json();
}

// Fetch users with specific roles (like store owners)
export async function fetchUsers(role = null) {
  const token = getToken();
  if (!token) throw new Error('Unauthorized: No token found');

  let url = new URL(`${API_BASE}/users`);
  if (role) {
    url.searchParams.append('role', role);
  }

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'Failed to fetch users');
  }

  return await response.json();
}