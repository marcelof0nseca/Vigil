const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function buildUrl(path, params) {
  const url = new URL(path, API_BASE_URL);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, value);
      }
    });
  }

  return url.toString();
}

export async function request(path, options = {}, params) {
  const response = await fetch(buildUrl(path, params), {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await response.json();

  if (!response.ok || payload.success === false) {
    const error = new Error(payload.message || `Erro HTTP ${response.status}`);
    error.details = payload.details || null;
    throw error;
  }

  return payload;
}
