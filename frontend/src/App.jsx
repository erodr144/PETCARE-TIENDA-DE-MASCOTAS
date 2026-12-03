import React, { useEffect, useMemo, useState } from 'react';
import { api, API_BASE } from './api';
import '../styles.css';
import '../availability.css';

const PET_TYPES = [
  ['PERRO', 'Perro'],
  ['GATO', 'Gato'],
  ['AVE', 'Ave'],
  ['CONEJO', 'Conejo'],
  ['OTRO', 'Otro'],
];

const loadJson = (key, fallback) => {
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const saveJson = (key, value) => window.localStorage.setItem(key, JSON.stringify(value));

function messageFor(error) {
  return error instanceof Error ? error.message : 'No fue posible completar la operación.';
}

function Notice({ children, type = 'error' }) {
  return <div className={`notice ${type}`} role="alert">{children}</div>;
}

function Logo() {
  return <span className="brand-badge"><img className="logo-small" src="/img/petCareLogo.png" alt="Logo PetCare" /> PetCare</span>;
}

function AuthScreen({ initialTab = 'login', onAuthenticated }) {
  const [tab, setTab] = useState(initialTab);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(event.currentTarget);
    try {
      const path = tab === 'login' ? '/auth/login' : '/registry/owner';
      const body = tab === 'login'
        ? { email: form.get('email').trim(), password: form.get('password') }
        : {
            name: form.get('name').trim(),
            email: form.get('email').trim(),
            phone: form.get('phone').trim(),
            password: form.get('password'),
          };
      const data = await api(path, { method: 'POST', body: JSON.stringify(body) });
      onAuthenticated({ id: data.id, name: data.name || body.name, email: data.email || body.email });
    } catch (error) {
      setError(messageFor(error));
    } finally {
      setBusy(false);
    }
  };

  const demo = () => onAuthenticated({ id: null, name: 'Usuario Demo', email: 'demo@petcare.test', demo: true });

  return (
    <main className="auth">
      <section className="brand">
        <div>
          <Logo />
          <h1>El cuidado de tu mascota, en un solo lugar.</h1>
          <p>Encuentra y gestiona servicios de cuidado para tus mascotas con información clara y confirmaciones organizadas.</p>
        </div>
        <p className="brand-badge">Universidad Iberoamericana</p>
      </section>
      <section className="auth-panel">
        <div className="panel">
          <div className="tabs" role="tablist" aria-label="Acceso a PetCare">
            <button type="button" className={tab === 'login' ? 'active' : ''} onClick={() => { setTab('login'); setError(''); }}>Iniciar sesión</button>
            <button type="button" className={tab === 'register' ? 'active' : ''} onClick={() => { setTab('register'); setError(''); }}>Crear cuenta</button>
          </div>
          {error && <Notice>{error}</Notice>}
          <h2>{tab === 'login' ? 'Bienvenido nuevamente' : 'Crear cuenta'}</h2>
          <p className="muted">{tab === 'login' ? 'Ingresa con el correo y la contraseña de tu cuenta registrada.' : 'Registra tus datos para comenzar a cuidar mejor a tus mascotas.'}</p>
          <form className="form" onSubmit={submit}>
            {tab === 'register' && (
              <div className="field"><label htmlFor="name">Nombre completo</label><input id="name" name="name" required maxLength="100" placeholder="Ej. Nombre Apellido" /></div>
            )}
            <div className={tab === 'register' ? 'form-grid' : ''}>
              <div className="field"><label htmlFor="email">Correo electrónico</label><input id="email" name="email" type="email" required maxLength="150" placeholder="correo@ejemplo.com" /></div>
              {tab === 'register' && <div className="field"><label htmlFor="phone">Teléfono</label><input id="phone" name="phone" required placeholder="3001234567" /></div>}
            </div>
            <div className="field"><label htmlFor="password">Contraseña</label><input id="password" name="password" type="password" required minLength="8" maxLength="72" placeholder="Mínimo 8 caracteres" /></div>
            <button className="primary" disabled={busy}>{busy ? 'Procesando...' : tab === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}</button>
          </form>
          {tab === 'login' && <button className="secondary" type="button" onClick={demo}>Explorar modo demo</button>}
        </div>
      </section>
    </main>
  );
}

function Home({ owner, navigate }) {
  return (
    <>
      <section className="hero">
        <div><h2>Hola, {owner.name}.</h2><p>Organiza el cuidado de tus mascotas desde un solo lugar.</p></div>
        <div className="top-actions"><button className="secondary" onClick={() => navigate('pets')}>Registrar mascota</button><button className="secondary" onClick={() => navigate('services')}>Buscar servicios</button></div>
      </section>
      <div className="card-grid">
        <button className="card card-action" onClick={() => navigate('pets')}><h3>🐾 Mis mascotas</h3><p className="muted">Registra y consulta la información de tus compañeros.</p></button>
        <button className="card card-action" onClick={() => navigate('services')}><h3>🩺 Servicios</h3><p className="muted">Consulta servicios, precios y franjas disponibles.</p></button>
        <button className="card card-action" onClick={() => navigate('history')}><h3>📋 Solicitudes</h3><p className="muted">Aquí verás tus reservas y estados.</p></button>
      </div>
    </>
  );
}

function Pets({ owner, setFlash }) {
  const [pets, setPets] = useState(() => loadJson('petcare_demo_pets', []));
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(Boolean(owner.id));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!owner.id) return;
    let active = true;
    setLoading(true);
    api(`/pets?ownerId=${encodeURIComponent(owner.id)}`)
      .then(data => active && setPets(data || []))
      .catch(error => active && setError(messageFor(error)))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [owner.id]);

  const savePet = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(event.currentTarget);
    const pet = { name: form.get('name').trim(), typePet: form.get('typePet'), age: Number(form.get('age')), description: form.get('description').trim() };
    try {
      if (owner.id) {
        const data = await api('/registry/pet', { method: 'POST', body: JSON.stringify({ ownerId: owner.id, ...pet }) });
        setPets(current => [...current, { ...pet, id: data.id }]);
      } else {
        setPets(current => [...current, pet]);
      }
      setShowForm(false);
      setFlash({ type: 'success', text: owner.id ? 'Mascota registrada correctamente en el backend.' : 'Mascota guardada en el modo demo.' });
    } catch (error) {
      setError(messageFor(error));
    } finally {
      setBusy(false);
    }
  };

  const removePet = async (pet) => {
    if (!window.confirm('¿Quieres eliminar esta mascota?')) return;
    try {
      if (owner.id && pet.id) await api(`/registry/pet?petId=${encodeURIComponent(pet.id)}&ownerId=${encodeURIComponent(owner.id)}`, { method: 'DELETE' });
      setPets(current => current.filter(item => String(item.id || item.name) !== String(pet.id || pet.name)));
      setFlash({ type: 'success', text: 'Mascota eliminada correctamente.' });
    } catch (error) {
      setError(messageFor(error));
    }
  };

  return (
    <>
      <div className="section-title"><div><h2>Mis mascotas</h2><p className="muted">Los datos se guardan en el backend de PetCare.</p></div><button className="primary" onClick={() => setShowForm(value => !value)}>{showForm ? 'Cerrar' : 'Agregar mascota'}</button></div>
      {error && <Notice>{error}</Notice>}
      {showForm && <form className="card form pet-form" onSubmit={savePet}><h3>Registrar mascota</h3><div className="form-grid"><div className="field"><label htmlFor="pet-name">Nombre</label><input id="pet-name" name="name" required maxLength="100" /></div><div className="field"><label htmlFor="pet-type">Tipo</label><select id="pet-type" name="typePet" required>{PET_TYPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div></div><div className="form-grid"><div className="field"><label htmlFor="pet-age">Edad</label><input id="pet-age" name="age" type="number" min="0" required /></div><div className="field"><label htmlFor="pet-description">Descripción</label><input id="pet-description" name="description" maxLength="500" placeholder="Características u observaciones" /></div></div><button className="primary" disabled={busy}>{busy ? 'Guardando...' : 'Guardar mascota'}</button></form>}
      {loading ? <div className="empty">Cargando mascotas...</div> : pets.length ? <div className="card-grid">{pets.map(pet => <article className="card pet-card" key={pet.id || pet.name}><div className="pet-avatar">🐾</div><div><h3>{pet.name}</h3><p className="muted">{pet.typePet} · {pet.age} años</p></div><button className="delete-button" onClick={() => removePet(pet)}>Eliminar</button></article>)}</div> : <div className="empty"><h3>Aún no tienes mascotas registradas</h3><p className="muted">Agrega la primera para empezar.</p></div>}
    </>
  );
}

function Services({ owner, navigate, setFlash }) {
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api('/services').then(data => setServices(data || [])).catch(error => setError(messageFor(error))); }, []);
  const filtered = useMemo(() => services.filter(service => `${service.name} ${service.category}`.toLowerCase().includes(search.toLowerCase())), [services, search]);

  const openService = async (id) => {
    setSelected({ loading: true });
    try { setSelected(await api(`/services/${id}`)); } catch (error) { setSelected({ error: messageFor(error) }); }
  };

  return (
    <>
      <div className="section-title"><div><h2>Servicios disponibles</h2><p className="muted">El catálogo se carga desde el backend.</p></div><input className="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Buscar servicio" aria-label="Buscar servicio" /></div>
      {error && <Notice>{error}</Notice>}
      <div className="card-grid">{filtered.length ? filtered.map(service => <article className="card service-card" key={service.id}><h3>{service.name}</h3><p className="muted">{service.category} · ${Number(service.price).toLocaleString('es-CO')}</p><p>{service.description}</p><button className="secondary" onClick={() => openService(service.id)}>Ver detalle y franjas</button></article>) : <div className="empty">No hay servicios que coincidan.</div>}</div>
      {selected && <ServiceDetail service={selected} owner={owner} navigate={navigate} setFlash={setFlash} />}
    </>
  );
}

function ServiceDetail({ service, owner, navigate, setFlash }) {
  const [pets, setPets] = useState([]);
  const [slots, setSlots] = useState(service.freeSlots || []);
  const [slotId, setSlotId] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!service.loading && !service.error) {
      setSlots(service.freeSlots || []);
      setSlotId(null);
    }
  }, [service.id, service.freeSlots, service.loading, service.error]);

  if (service.loading) return <div className="card detail-card">Cargando detalle...</div>;
  if (service.error) return <div className="card detail-card"><Notice>{service.error}</Notice></div>;

  const refreshAvailability = async () => {
    const latest = await api(`/services/${encodeURIComponent(service.id)}`);
    setSlots(latest.freeSlots || []);
    return latest.freeSlots || [];
  };

  const chooseSlot = async (id) => {
    setSlotId(current => current === id ? null : id);
    setError('');
    if (!owner.id) return;
    try {
      setPets(await api(`/pets?ownerId=${encodeURIComponent(owner.id)}`));
    } catch (error) {
      setError(messageFor(error));
    }
  };

  const request = async (event) => {
    event.preventDefault();
    if (!slotId) {
      setError('Selecciona una franja disponible antes de continuar.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const form = new FormData(event.currentTarget);
      const response = await api('/service-requests', { method: 'POST', body: JSON.stringify({ ownerId: owner.id, petId: form.get('petId'), slotId }) });
      setFlash({ type: 'success', text: `Solicitud creada para ${response.offeringName || service.name}.` });
      setSlots(current => current.filter(slot => slot.id !== slotId));
      setSlotId(null);
    } catch (error) {
      setError(messageFor(error));
      // Si otra solicitud ganó la franja, la vista se sincroniza con el backend.
      try {
        const latestSlots = await refreshAvailability();
        if (!latestSlots.some(slot => slot.id === slotId)) setSlotId(null);
      } catch {
        // Conservamos el mensaje original si el backend no está disponible.
      }
    } finally {
      setBusy(false);
    }
  };

  return <article className="card detail-card"><h2>{service.name}</h2><p>{service.description}</p><p className="muted">{service.conditions || 'Sin condiciones adicionales'} · ${Number(service.price).toLocaleString('es-CO')}</p><div className="availability-heading"><div><h3>Franjas disponibles</h3><p className="muted">Selecciona una opción libre para continuar.</p></div><span className="availability-count">{slots.length} {slots.length === 1 ? 'disponible' : 'disponibles'}</span></div><div className="slot-list">{slots.length ? slots.map(slot => <button type="button" key={slot.id} className={`secondary slot ${slotId === slot.id ? 'selected' : ''}`} aria-pressed={slotId === slot.id} onClick={() => chooseSlot(slot.id)}><strong>{slot.date}</strong><span>{slot.startTime.slice(0, 5)}–{slot.endTime.slice(0, 5)}</span>{slotId === slot.id && <small>Seleccionada</small>}</button>) : <p className="muted">No hay franjas libres en este momento. Regresa más tarde para consultar disponibilidad.</p>}</div>{!owner.id && slotId && <><Notice type="error">Inicia sesión o crea una cuenta para solicitar este servicio.</Notice><div className="top-actions"><button className="secondary" onClick={() => navigate('login')}>Iniciar sesión</button><button className="secondary" onClick={() => navigate('register')}>Crear cuenta</button></div></>}{owner.id && slotId && <form className="form request-form" onSubmit={request}><h3>Solicitar servicio</h3>{error && <Notice>{error}</Notice>}<div className="field"><label htmlFor="request-pet">Mascota</label><select id="request-pet" name="petId" required><option value="">Selecciona una mascota</option>{pets.map(pet => <option key={pet.id} value={pet.id}>{pet.name}</option>)}</select></div><button className="primary" disabled={busy}>{busy ? 'Enviando...' : 'Solicitar franja'}</button></form>}</article>;
}

function requestStatus(status) {
  return ({ PENDIENTE: 'Pendiente', ACEPTADO: 'Aceptada', RECHAZADO: 'Rechazada', CANCELADA: 'Cancelada' })[status] || status;
}

function History({ owner, navigate, setFlash }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(Boolean(owner.id));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!owner.id) return;
    api(`/service-requests/mine?ownerId=${encodeURIComponent(owner.id)}`).then(data => setRequests(data || [])).catch(error => setError(messageFor(error))).finally(() => setLoading(false));
  }, [owner.id]);

  if (!owner.id) return <><Notice>Inicia sesión o crea una cuenta para ver tu historial.</Notice><div className="top-actions"><button className="secondary" onClick={() => navigate('login')}>Iniciar sesión</button><button className="secondary" onClick={() => navigate('register')}>Crear cuenta</button></div></>;

  const cancel = async (id) => {
    if (!window.confirm('¿Seguro que quieres cancelar esta solicitud?')) return;
    try { await api(`/service-requests/${encodeURIComponent(id)}/cancel?ownerId=${encodeURIComponent(owner.id)}`, { method: 'PATCH' }); setRequests(current => current.map(item => item.id === id ? { ...item, status: 'CANCELADA' } : item)); setFlash({ type: 'success', text: 'Solicitud cancelada. La franja volvió a quedar disponible.' }); } catch (error) { setError(messageFor(error)); }
  };

  return <><div className="section-title"><div><h2>Mis solicitudes</h2><p className="muted">Consulta tus servicios, horarios y estados.</p></div><button className="secondary" onClick={() => navigate('services')}>Ver servicios</button></div>{error && <Notice>{error}</Notice>}{loading ? <div className="empty">Cargando solicitudes...</div> : requests.length ? <div className="card-grid">{requests.map(item => <article className="card request-card" key={item.id}><div className="request-card-head"><div><h3>{item.offeringName}</h3><p className="muted">{item.petName}</p></div><span className={`status status-${String(item.status).toLowerCase()}`}>{requestStatus(item.status)}</span></div><p><strong>Fecha:</strong> {item.date} · <strong>Hora:</strong> {(item.startTime || '').slice(0, 5)}</p>{item.status === 'PENDIENTE' && <button className="secondary" onClick={() => cancel(item.id)}>Cancelar</button>}</article>)}</div> : <div className="empty"><h3>Aún no tienes solicitudes</h3><p className="muted">Elige un servicio y una franja para comenzar.</p><button className="secondary" onClick={() => navigate('services')}>Ver servicios</button></div>}</>;
}

function Dashboard({ owner, setOwner }) {
  const [section, setSection] = useState('home');
  const [flash, setFlash] = useState(null);

  const navigate = (destination) => {
    if (destination === 'login' || destination === 'register') { setOwner(null); window.localStorage.removeItem('petcare_owner'); return; }
    setFlash(null);
    setSection(destination);
  };

  const logout = () => { window.localStorage.removeItem('petcare_owner'); setOwner(null); };
  const content = section === 'home' ? <Home owner={owner} navigate={navigate} /> : section === 'pets' ? <Pets owner={owner} setFlash={setFlash} /> : section === 'services' ? <Services owner={owner} navigate={navigate} setFlash={setFlash} /> : <History owner={owner} navigate={navigate} setFlash={setFlash} />;

  return <div className="shell"><header className="appbar"><h1><img className="logo-small" src="/img/petCareLogo.png" alt="Logo PetCare" /> PetCare</h1><nav className="nav" aria-label="Navegación principal">{[['home', 'Inicio'], ['pets', 'Mis mascotas'], ['services', 'Servicios'], ['history', 'Solicitudes']].map(([key, label]) => <button key={key} className={section === key ? 'active' : ''} onClick={() => navigate(key)}>{label}</button>)}<button onClick={logout}>Salir</button></nav></header><main className="main">{flash && <Notice type={flash.type}>{flash.text}</Notice>}{content}</main></div>;
}

export default function App() {
  const [owner, setOwner] = useState(() => loadJson('petcare_owner', null));
  const authenticated = (user) => { setOwner(user); saveJson('petcare_owner', user); };
  return owner ? <Dashboard owner={owner} setOwner={setOwner} /> : <AuthScreen onAuthenticated={authenticated} />;
}

export { API_BASE };
