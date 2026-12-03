import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App.jsx';

const { apiMock } = vi.hoisted(() => ({ apiMock: vi.fn() }));

vi.mock('./api', () => ({
  api: apiMock,
  API_BASE: '/api',
}));

const owner = { id: 'owner-1', name: 'Ana Mosquera', email: 'ana@ibero.com' };

function renderLoggedIn() {
  window.localStorage.setItem('petcare_owner', JSON.stringify(owner));
  return render(<App />);
}

beforeEach(() => {
  apiMock.mockReset();
  window.localStorage.clear();
  vi.stubGlobal('confirm', vi.fn(() => true));
});

afterEach(() => {
  cleanup();
});

describe('autenticación', () => {
  it('inicia sesión y conserva el propietario', async () => {
    const user = userEvent.setup();
    apiMock.mockResolvedValueOnce({ id: owner.id, name: owner.name, email: owner.email });
    render(<App />);

    await user.type(screen.getByLabelText('Correo electrónico'), 'ANA@IBERO.COM');
    await user.type(screen.getByLabelText('Contraseña'), 'Clave12345');
    await user.click(screen.getAllByRole('button', { name: 'Iniciar sesión' }).at(-1));

    expect(await screen.findByText('Hola, Ana Mosquera.')).toBeInTheDocument();
    expect(apiMock).toHaveBeenCalledWith('/auth/login', expect.objectContaining({ method: 'POST' }));
    expect(JSON.parse(window.localStorage.getItem('petcare_owner'))).toEqual(owner);
  });

  it('muestra el error cuando las credenciales son rechazadas', async () => {
    const user = userEvent.setup();
    apiMock.mockRejectedValueOnce(new Error('El correo o la contraseña no son correctos.'));
    render(<App />);

    await user.type(screen.getByLabelText('Correo electrónico'), 'ana@ibero.com');
    await user.type(screen.getByLabelText('Contraseña'), 'incorrecta');
    await user.click(screen.getAllByRole('button', { name: 'Iniciar sesión' }).at(-1));

    expect(await screen.findByRole('alert')).toHaveTextContent('El correo o la contraseña no son correctos.');
    expect(screen.getAllByRole('button', { name: 'Iniciar sesión' }).at(-1)).toBeEnabled();
  });

  it('permite crear una cuenta desde la pestaña de registro', async () => {
    const user = userEvent.setup();
    apiMock.mockResolvedValueOnce({ id: 'owner-2' });
    render(<App />);
    await user.click(screen.getAllByRole('button', { name: 'Crear cuenta' }).at(0));
    await user.type(screen.getByLabelText('Nombre completo'), 'Carlos Pérez');
    await user.type(screen.getByLabelText('Correo electrónico'), 'CARLOS@IBERO.COM');
    await user.type(screen.getByLabelText('Teléfono'), '3001234567');
    await user.type(screen.getByLabelText('Contraseña'), 'Clave12345');
    await user.click(screen.getAllByRole('button', { name: 'Crear cuenta' }).at(-1));

    expect(await screen.findByText('Hola, Carlos Pérez.')).toBeInTheDocument();
    expect(apiMock).toHaveBeenCalledWith('/registry/owner', expect.objectContaining({ method: 'POST' }));
    expect(JSON.parse(window.localStorage.getItem('petcare_owner'))).toMatchObject({ id: 'owner-2', email: 'CARLOS@IBERO.COM' });
  });

  it('permite entrar al modo demo sin llamar al backend', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Explorar modo demo' }));
    expect(await screen.findByText('Hola, Usuario Demo.')).toBeInTheDocument();
    expect(apiMock).not.toHaveBeenCalled();
  });

  it('recupera una sesión corrupta guardada en el navegador', () => {
    window.localStorage.setItem('petcare_owner', '{no-json');
    render(<App />);
    expect(screen.getByText('Bienvenido nuevamente')).toBeInTheDocument();
  });

  it('permite alternar de registro a inicio de sesión', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    expect(screen.getByText('Bienvenido nuevamente')).toBeInTheDocument();
  });

  it('permite salir y volver a la pantalla de autenticación', async () => {
    const user = userEvent.setup();
    renderLoggedIn();
    await user.click(screen.getByRole('button', { name: 'Salir' }));
    expect(await screen.findByText('Bienvenido nuevamente')).toBeInTheDocument();
    expect(window.localStorage.getItem('petcare_owner')).toBeNull();
  });

  it('ejecuta los accesos rápidos y las tarjetas del inicio', async () => {
    const user = userEvent.setup();
    apiMock.mockResolvedValue([]);
    renderLoggedIn();

    await user.click(screen.getByRole('button', { name: 'Registrar mascota' }));
    await user.click(screen.getByRole('button', { name: 'Inicio' }));
    await user.click(screen.getByRole('button', { name: 'Buscar servicios' }));
    await user.click(screen.getByRole('button', { name: 'Inicio' }));
    await user.click(screen.getAllByRole('button', { name: /Mis mascotas/ }).at(-1));
    await user.click(screen.getByRole('button', { name: 'Inicio' }));
    await user.click(screen.getAllByRole('button', { name: /Servicios/ }).at(-1));
    await user.click(screen.getByRole('button', { name: 'Inicio' }));
    await user.click(screen.getAllByRole('button', { name: /Solicitudes/ }).at(-1));
    expect(await screen.findByText('Aún no tienes solicitudes')).toBeInTheDocument();
  });
});

describe('mascotas', () => {
  it('carga, registra y elimina una mascota persistida', async () => {
    const user = userEvent.setup();
    apiMock.mockResolvedValueOnce([{ id: 'pet-1', name: 'Luna', typePet: 'GATO', age: 3 }]);
    renderLoggedIn();
    await user.click(screen.getByRole('button', { name: 'Mis mascotas' }));
    expect(await screen.findByText('Luna')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Agregar mascota' }));
    await user.type(screen.getByLabelText('Nombre'), 'Max');
    await user.selectOptions(screen.getByLabelText('Tipo'), 'PERRO');
    await user.type(screen.getByLabelText('Edad'), '4');
    await user.type(screen.getByLabelText('Descripción'), 'Juguetón');
    apiMock.mockResolvedValueOnce({ id: 'pet-2' });
    await user.click(screen.getByRole('button', { name: 'Guardar mascota' }));
    expect(await screen.findByText('Max')).toBeInTheDocument();

    apiMock.mockResolvedValueOnce(null);
    await user.click(within(screen.getByText('Max').closest('article')).getByRole('button', { name: 'Eliminar' }));
    await waitFor(() => expect(screen.queryByText('Max')).not.toBeInTheDocument());
    expect(window.confirm).toHaveBeenCalled();
  });

  it('permite agregar una mascota en modo demo', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Explorar modo demo' }));
    await user.click(screen.getByRole('button', { name: 'Mis mascotas' }));
    await user.click(screen.getByRole('button', { name: 'Agregar mascota' }));
    await user.type(screen.getByLabelText('Nombre'), 'Nala');
    await user.type(screen.getByLabelText('Edad'), '2');
    await user.click(screen.getByRole('button', { name: 'Guardar mascota' }));
    expect(await screen.findByText('Nala')).toBeInTheDocument();
  });

  it('muestra el error cuando no puede cargar las mascotas', async () => {
    const user = userEvent.setup();
    apiMock.mockRejectedValueOnce('backend offline');
    renderLoggedIn();
    await user.click(screen.getByRole('button', { name: 'Mis mascotas' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No fue posible completar la operación.');
  });

  it('muestra el error al registrar una mascota en el backend', async () => {
    const user = userEvent.setup();
    apiMock.mockResolvedValueOnce([]).mockRejectedValueOnce(new Error('No se pudo guardar la mascota.'));
    renderLoggedIn();
    await user.click(screen.getByRole('button', { name: 'Mis mascotas' }));
    await user.click(await screen.findByRole('button', { name: 'Agregar mascota' }));
    await user.type(screen.getByLabelText('Nombre'), 'Toby');
    await user.type(screen.getByLabelText('Edad'), '1');
    await user.click(screen.getByRole('button', { name: 'Guardar mascota' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo guardar la mascota.');
  });
});

describe('servicios y solicitudes', () => {
  const service = {
    id: 'service-1',
    name: 'Baño',
    category: 'Higiene',
    price: 25000,
    description: 'Baño completo',
  };
  const detail = {
    ...service,
    conditions: 'Con cita previa',
    freeSlots: [{ id: 'slot-1', date: '2026-12-10', startTime: '09:00:00', endTime: '10:00:00' }],
  };

  it('filtra el catálogo y muestra el detalle de un servicio', async () => {
    const user = userEvent.setup();
    apiMock.mockResolvedValueOnce([service]).mockResolvedValueOnce(detail);
    renderLoggedIn();
    await user.click(screen.getByRole('button', { name: 'Servicios' }));
    expect(await screen.findByText('Baño')).toBeInTheDocument();
    await user.type(screen.getByRole('textbox', { name: 'Buscar servicio' }), 'inexistente');
    expect(screen.getByText('No hay servicios que coincidan.')).toBeInTheDocument();
    await user.clear(screen.getByRole('textbox', { name: 'Buscar servicio' }));
    await user.click(screen.getByRole('button', { name: 'Ver detalle y franjas' }));
    expect(screen.getByText(/Con cita previa/)).toBeInTheDocument();
    expect(screen.getByText('2026-12-10')).toBeInTheDocument();
  });

  it('muestra errores al cargar el catálogo y el detalle', async () => {
    const user = userEvent.setup();
    apiMock.mockRejectedValueOnce(new Error('No se pudo cargar el catálogo.'));
    renderLoggedIn();
    await user.click(screen.getByRole('button', { name: 'Servicios' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar el catálogo.');

    cleanup();
    apiMock.mockReset();
    apiMock.mockResolvedValueOnce([service]).mockRejectedValueOnce(new Error('No se pudo cargar el detalle.'));
    renderLoggedIn();
    await user.click(screen.getByRole('button', { name: 'Servicios' }));
    await user.click(await screen.findByRole('button', { name: 'Ver detalle y franjas' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar el detalle.');
  });

  it('permite seleccionar una franja en modo demo y redirige al registro', async () => {
    const user = userEvent.setup();
    apiMock.mockResolvedValueOnce([service]).mockResolvedValueOnce(detail);
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Explorar modo demo' }));
    await user.click(screen.getByRole('button', { name: 'Servicios' }));
    await user.click(await screen.findByRole('button', { name: 'Ver detalle y franjas' }));
    await user.click(await screen.findByRole('button', { name: /2026-12-10/ }));
    expect(screen.getByRole('alert')).toHaveTextContent('Inicia sesión o crea una cuenta');
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    expect(await screen.findByText('Bienvenido nuevamente')).toBeInTheDocument();
  });

  it('ofrece crear una cuenta desde una franja seleccionada en modo demo', async () => {
    const user = userEvent.setup();
    apiMock.mockResolvedValueOnce([service]).mockResolvedValueOnce(detail);
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Explorar modo demo' }));
    await user.click(screen.getByRole('button', { name: 'Servicios' }));
    await user.click(await screen.findByRole('button', { name: 'Ver detalle y franjas' }));
    await user.click(await screen.findByRole('button', { name: /2026-12-10/ }));
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    expect(await screen.findByText('Crear cuenta')).toBeInTheDocument();
  });

  it('solicita una franja y actualiza el estado de la vista', async () => {
    const user = userEvent.setup();
    apiMock
      .mockResolvedValueOnce([service])
      .mockResolvedValueOnce(detail)
      .mockResolvedValueOnce([{ id: 'pet-1', name: 'Luna', typePet: 'GATO', age: 3 }])
      .mockResolvedValueOnce({ offeringName: 'Baño' });
    renderLoggedIn();
    await user.click(screen.getByRole('button', { name: 'Servicios' }));
    await user.click(await screen.findByRole('button', { name: 'Ver detalle y franjas' }));
    await user.click(await screen.findByRole('button', { name: /2026-12-10/ }));
    await user.selectOptions(await screen.findByLabelText('Mascota'), 'pet-1');
    await user.click(screen.getByRole('button', { name: 'Solicitar franja' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Solicitud creada para Baño.');
  });

  it('conserva el mensaje si una franja fue ocupada y falla la sincronización', async () => {
    const user = userEvent.setup();
    apiMock
      .mockResolvedValueOnce([service])
      .mockResolvedValueOnce(detail)
      .mockResolvedValueOnce([{ id: 'pet-1', name: 'Luna', typePet: 'GATO', age: 3 }])
      .mockRejectedValueOnce(new Error('La franja ya no está disponible.'))
      .mockRejectedValueOnce(new Error('Backend temporalmente caído.'));
    renderLoggedIn();
    await user.click(screen.getByRole('button', { name: 'Servicios' }));
    await user.click(await screen.findByRole('button', { name: 'Ver detalle y franjas' }));
    await user.click(await screen.findByRole('button', { name: /2026-12-10/ }));
    await user.selectOptions(await screen.findByLabelText('Mascota'), 'pet-1');
    await user.click(screen.getByRole('button', { name: 'Solicitar franja' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('La franja ya no está disponible.');
  });

  it('permite cancelar una solicitud pendiente', async () => {
    const user = userEvent.setup();
    apiMock.mockResolvedValueOnce([{ id: 'request-1', offeringName: 'Baño', petName: 'Luna', status: 'PENDIENTE', date: '2026-12-10', startTime: '09:00:00' }]).mockResolvedValueOnce(null);
    renderLoggedIn();
    await user.click(screen.getByRole('button', { name: 'Solicitudes' }));
    expect(await screen.findByText('Baño')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(await screen.findByText('Cancelada')).toBeInTheDocument();
    expect(window.confirm).toHaveBeenCalledWith('¿Seguro que quieres cancelar esta solicitud?');
  });

  it('muestra el historial sin sesión y permite abrir el registro', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Explorar modo demo' }));
    await user.click(screen.getByRole('button', { name: 'Solicitudes' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Inicia sesión o crea una cuenta');
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    expect(await screen.findByText('Crear cuenta')).toBeInTheDocument();
  });

  it('permite ir al catálogo desde un historial vacío', async () => {
    const user = userEvent.setup();
    apiMock.mockResolvedValueOnce([]).mockResolvedValueOnce([]);
    renderLoggedIn();
    await user.click(screen.getByRole('button', { name: 'Solicitudes' }));
    expect(await screen.findByText('Aún no tienes solicitudes')).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: 'Ver servicios' }).at(-1));
    expect(await screen.findByText('Servicios disponibles')).toBeInTheDocument();
  });
});

