const localApi = window.localStorage.getItem('petcare_api_url');

export const API_BASE = localApi ||
  ((window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:8080'
    : '/api');

export async function api(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });
  } catch {
    throw new Error(`No se pudo conectar con el backend en ${API_BASE}. Verifica que Spring Boot esté iniciado.`);
  }

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { detail: text };
  }

  if (!response.ok) {
    throw new Error(data?.detail || data?.message || data?.title || `La operación falló (${response.status}).`);
  }
  return data;
}
