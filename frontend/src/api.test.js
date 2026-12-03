import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from './api';

function response({ status = 200, body = '', contentType = 'application/json' } = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => contentType },
    text: vi.fn().mockResolvedValue(body),
  };
}

describe('cliente HTTP del frontend', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('envía JSON y devuelve una respuesta JSON', async () => {
    fetch.mockResolvedValue(response({ body: JSON.stringify({ ok: true }) }));

    await expect(api('/services', { method: 'GET', headers: { 'X-Test': 'yes' } })).resolves.toEqual({ ok: true });
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/services'),
      expect.objectContaining({
        method: 'GET',
        headers: { 'Content-Type': 'application/json', 'X-Test': 'yes' },
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it('devuelve null cuando el backend responde sin contenido', async () => {
    fetch.mockResolvedValue(response({ body: '', contentType: 'text/plain' }));
    await expect(api('/health')).resolves.toBeNull();
  });

  it('tolera JSON inválido y respuestas de error con detalle', async () => {
    fetch.mockResolvedValueOnce(response({ body: '{no-json' }));
    await expect(api('/bad-json')).resolves.toBeNull();

    fetch.mockResolvedValueOnce(response({ status: 400, body: JSON.stringify({ detail: 'Datos inválidos' }) }));
    await expect(api('/validation')).rejects.toThrow('Datos inválidos');
  });

  it('normaliza errores temporales del proxy y errores HTTP genéricos', async () => {
    fetch.mockResolvedValueOnce(response({ status: 502, body: 'Bad Gateway', contentType: 'text/html' }));
    await expect(api('/gateway')).rejects.toThrow('no está disponible temporalmente');

    fetch.mockResolvedValueOnce(response({ status: 400, body: JSON.stringify({ message: 'Solicitud inválida' }) }));
    await expect(api('/message')).rejects.toThrow('Solicitud inválida');

    fetch.mockResolvedValueOnce(response({ status: 422, body: JSON.stringify({ title: 'No procesable' }) }));
    await expect(api('/title')).rejects.toThrow('No procesable');

    fetch.mockResolvedValueOnce(response({ status: 500, body: JSON.stringify({}) }));
    await expect(api('/unknown')).rejects.toThrow('La operación falló (500).');
  });

  it('distingue timeout de una falla de conexión', async () => {
    fetch.mockRejectedValueOnce(Object.assign(new Error('aborted'), { name: 'AbortError' }));
    await expect(api('/slow')).rejects.toThrow('está tardando en responder');

    fetch.mockRejectedValueOnce(new Error('offline'));
    await expect(api('/offline')).rejects.toThrow('No se pudo conectar con el backend');
  });
});
