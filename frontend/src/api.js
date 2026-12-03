const localApi = window.localStorage.getItem('petcare_api_url');

const REQUEST_TIMEOUT_MS = 30000;

export const API_BASE = localApi ||
  ((window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:8081'
    : '/api');

export async function api(path, options = {}) {
  let response;
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      signal: options.signal || controller.signal,
    });
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error('El servicio está tardando en responder. Intenta de nuevo en unos segundos.');
    }
    throw new Error(`No se pudo conectar con el backend en ${API_BASE}. Verifica que Spring Boot esté iniciado.`);
  } finally {
    window.clearTimeout(timeout);
  }

  const text = await response.text();
  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (text && (contentType.includes('json') || text.trimStart().startsWith('{') || text.trimStart().startsWith('['))) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    if ([502, 503, 504].includes(response.status)) {
      throw new Error('El servicio no está disponible temporalmente. Intenta de nuevo en unos segundos.');
    }
    throw new Error(data?.detail || data?.message || data?.title || `La operación falló (${response.status}).`);
  }
  return data;
}
