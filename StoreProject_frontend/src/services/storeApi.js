const API_BASE = 'http://localhost:3000/api/users';

function getToken() {
  return localStorage.getItem('token');
}

export async function fetchStores(filters = {}) {
  const token = getToken();
  if (!token) throw new Error('Unauthorized: No token found');

  const url = new URL(`${API_BASE}/stores`);
  Object.entries(filters).forEach(([key, value]) => {
    if (value) url.searchParams.append(key, value);
  });

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'Failed to fetch stores');
  }

  return await response.json();
}

export async function submitRating(storeId, ratingValue) {
  const token = getToken();
  if (!token) throw new Error('Unauthorized: No token found');

  const response = await fetch(`${API_BASE}/ratings`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ storeId, ratingValue })
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'Failed to submit rating');
  }

  return await response.json();
}

export async function updateRating(ratingId, ratingValue) {
  const token = getToken();
  if (!token) throw new Error('Unauthorized: No token found');

  const response = await fetch(`${API_BASE}/ratings/${ratingId}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ ratingValue })
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'Failed to update rating');
  }

  return await response.json();
}
