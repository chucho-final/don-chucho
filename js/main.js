'use strict';

/*
 * Parqueadero Don Chucho — JavaScript con Programación Orientada a Objetos.
 * Pilares demostrados:
 * 1) Abstracción: Servicio define el contrato general y no puede instanciarse directamente.
 * 2) Encapsulación: Servicio y GestorPreferencias protegen su estado con campos privados (#).
 * 3) Herencia: clases especializadas extienden la clase base Servicio.
 * 4) Polimorfismo: cada tipo de servicio implementa getDetalle(); renderCard() llama ese método
 *    sin conocer qué subclase concreta recibe.
 */

const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

/** ABSTRACCIÓN: representa cualquier servicio del parqueadero. */
class Servicio {
  #nombre;
  #descripcion;
  #icono;
  #categoria;
  #tipo;

  constructor({ nombre, descripcion, icono, categoria, tipo }) {
    if (new.target === Servicio) {
      throw new Error('Servicio es una clase abstracta y no debe instanciarse directamente.');
    }
    if (!nombre || !descripcion || !icono || !categoria || !tipo) {
      throw new TypeError('Todos los atributos del servicio son obligatorios.');
    }
    this.#nombre = nombre;
    this.#descripcion = descripcion;
    this.#icono = icono;
    this.#categoria = categoria;
    this.#tipo = tipo;
  }

  get nombre() { return this.#nombre; }
  get descripcion() { return this.#descripcion; }
  get icono() { return this.#icono; }
  get categoria() { return this.#categoria; }
  get tipo() { return this.#tipo; }

  /** Método abstracto: las subclases deben redefinirlo. */
  getDetalle() {
    throw new Error('Cada servicio concreto debe implementar getDetalle().');
  }

  renderCard() {
    // POLIMORFISMO: la implementación concreta de getDetalle depende de la subclase.
    return `
      <div class="col-md-6 col-xl-4 service-result" data-service-category="${escapeHTML(this.#tipo)}">
        <article class="service-card">
          <div class="service-card-body">
            <div class="service-icon" aria-hidden="true"><i class="bi ${escapeHTML(this.#icono)}"></i></div>
            <span class="service-category">${escapeHTML(this.#categoria)}</span>
            <h3 class="h5 fw-bold mt-2">${escapeHTML(this.#nombre)}</h3>
            <p class="mb-3">${escapeHTML(this.#descripcion)}</p>
            <button class="service-more" type="button" data-service-detail="${escapeHTML(this.#nombre)}" title="${escapeHTML(this.getDetalle())}" aria-label="Consultar detalles de ${escapeHTML(this.#nombre)}">Conocer detalles <i class="bi bi-arrow-right ms-1"></i></button>
          </div>
        </article>
      </div>`;
  }
}

/** HERENCIA: categoría concreta para estacionamiento. */
class ServicioEstacionamiento extends Servicio {
  #vehiculo;
  constructor(datos) {
    super({ ...datos, tipo: 'estacionamiento' });
    this.#vehiculo = datos.vehiculo;
  }
  getDetalle() {
    return `Categoría de referencia para ${this.#vehiculo}. Confirma con el establecimiento la disponibilidad, las condiciones de ingreso, el horario y la tarifa aplicable.`;
  }
}

/** HERENCIA: categoría concreta para gestión operativa. */
class ServicioOperacion extends Servicio {
  #proceso;
  constructor(datos) {
    super({ ...datos, tipo: 'operacion' });
    this.#proceso = datos.proceso;
  }
  getDetalle() {
    return `${this.#proceso}. Esta descripción es informativa: el alcance real del proceso debe ser confirmado por los responsables de Don Chucho.`;
  }
}

/** HERENCIA: categoría concreta para atención al cliente. */
class ServicioAtencion extends Servicio {
  #canal;
  constructor(datos) {
    super({ ...datos, tipo: 'operacion' });
    this.#canal = datos.canal;
  }
  getDetalle() {
    return `Orientación sobre ${this.#canal}. Los canales disponibles y los tiempos de respuesta deben definirse con información oficial del establecimiento.`;
  }
}

/** Catálogo polimórfico: todos comparten renderCard(), cada subclase aporta su detalle. */
class CatalogoServicios {
  #servicios;
  constructor() {
    this.#servicios = [
      new ServicioEstacionamiento({ nombre: 'Estacionamiento de automóviles', descripcion: 'Información de referencia sobre espacios para vehículos particulares.', icono: 'bi-car-front-fill', categoria: 'Vehículos', vehiculo: 'automóviles' }),
      new ServicioEstacionamiento({ nombre: 'Estacionamiento de motocicletas', descripcion: 'Consulta las condiciones de estacionamiento para motocicletas.', icono: 'bi-bicycle', categoria: 'Vehículos', vehiculo: 'motocicletas' }),
      new ServicioEstacionamiento({ nombre: 'Estacionamiento de otros vehículos', descripcion: 'Consulta previamente si el tamaño y tipo de tu vehículo son admitidos.', icono: 'bi-truck-front-fill', categoria: 'Vehículos', vehiculo: 'otros tipos de vehículos' }),
      new ServicioOperacion({ nombre: 'Control de entrada y salida', descripcion: 'Categoría relacionada con el registro organizado del movimiento vehicular.', icono: 'bi-arrow-left-right', categoria: 'Gestión', proceso: 'El control de entrada y salida puede ayudar a organizar el flujo vehicular' }),
      new ServicioOperacion({ nombre: 'Información de permanencia y tarifas', descripcion: 'Consulta directamente los tiempos, condiciones y valores vigentes.', icono: 'bi-receipt-cutoff', categoria: 'Información', proceso: 'La información de permanencia y tarifas debe ser clara y verificable' }),
      new ServicioAtencion({ nombre: 'Orientación al cliente', descripcion: 'Un punto de consulta para resolver dudas sobre los servicios.', icono: 'bi-chat-dots-fill', categoria: 'Atención', canal: 'servicios, condiciones y ubicación' })
    ];
  }
  obtenerTodos() { return [...this.#servicios]; }
  buscarPorNombre(nombre) { return this.#servicios.find(servicio => servicio.nombre === nombre) ?? null; }
  renderizar(filtro = 'todos') {
    return this.#servicios
      .filter(servicio => filtro === 'todos' || servicio.tipo === filtro)
      .map(servicio => servicio.renderCard())
      .join('');
  }
}

/** ENCAPSULACIÓN: preferencias privadas y persistentes. */
class GestorPreferencias {
  #tema = 'claro';
  #clave = 'don-chucho-tema';
  constructor() { this.cargar(); }
  get tema() { return this.#tema; }
  cargar() {
    try {
      const guardado = localStorage.getItem(this.#clave);
      this.#tema = guardado === 'oscuro' ? 'oscuro' : 'claro';
    } catch (error) {
      this.#tema = 'claro';
      console.warn('No fue posible leer la preferencia de tema.', error);
    }
    this.aplicar();
  }
  cambiar() {
    this.#tema = this.#tema === 'claro' ? 'oscuro' : 'claro';
    this.aplicar();
    try { localStorage.setItem(this.#clave, this.#tema); }
    catch (error) { console.warn('No fue posible guardar la preferencia de tema.', error); }
  }
  aplicar() {
    document.documentElement.dataset.theme = this.#tema;
    const button = document.querySelector('[data-theme-toggle]');
    if (button) {
      const dark = this.#tema === 'oscuro';
      button.innerHTML = `<i class="bi ${dark ? 'bi-sun-fill' : 'bi-moon-stars'}" aria-hidden="true"></i>`;
      button.setAttribute('aria-label', dark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro');
      button.setAttribute('title', dark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro');
      button.setAttribute('aria-pressed', String(dark));
    }
  }
}

/** Abstracción para la consulta del clima mediante fetch y API externa. */
class ServicioClima {
  #endpoint = 'https://api.open-meteo.com/v1/forecast?latitude=1.15&longitude=-76.65&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&timezone=America%2FBogota';
  #descripciones = {
    0: ['Despejado', 'bi-sun-fill'], 1: ['Mayormente despejado', 'bi-sun'], 2: ['Parcialmente nublado', 'bi-cloud-sun'], 3: ['Nublado', 'bi-clouds'],
    45: ['Niebla', 'bi-cloud-fog'], 48: ['Niebla con escarcha', 'bi-cloud-fog'], 51: ['Llovizna ligera', 'bi-cloud-drizzle'], 53: ['Llovizna moderada', 'bi-cloud-drizzle'], 55: ['Llovizna densa', 'bi-cloud-drizzle'],
    61: ['Lluvia ligera', 'bi-cloud-rain'], 63: ['Lluvia moderada', 'bi-cloud-rain-heavy'], 65: ['Lluvia intensa', 'bi-cloud-rain-heavy'], 71: ['Nieve ligera', 'bi-snow'], 73: ['Nieve moderada', 'bi-snow'], 75: ['Nieve intensa', 'bi-snow'],
    80: ['Chubascos ligeros', 'bi-cloud-rain'], 81: ['Chubascos moderados', 'bi-cloud-rain-heavy'], 82: ['Chubascos intensos', 'bi-cloud-rain-heavy'], 95: ['Tormenta', 'bi-cloud-lightning-rain'], 96: ['Tormenta con granizo', 'bi-cloud-lightning-rain'], 99: ['Tormenta fuerte con granizo', 'bi-cloud-lightning-rain']
  };
  async consultar() {
    const respuesta = await fetch(this.#endpoint, { headers: { Accept: 'application/json' } });
    if (!respuesta.ok) throw new Error(`La API respondió con estado ${respuesta.status}.`);
    const datos = await respuesta.json();
    if (!datos.current || typeof datos.current.temperature_2m !== 'number') throw new Error('La API no devolvió los datos meteorológicos esperados.');
    const current = datos.current;
    const [descripcion, icono] = this.#descripciones[current.weather_code] ?? ['Condición meteorológica', 'bi-cloud'];
    return {
      temperatura: Math.round(current.temperature_2m), sensacion: Math.round(current.apparent_temperature), humedad: current.relative_humidity_2m,
      viento: Math.round(current.wind_speed_10m), descripcion, icono, hora: current.time, unidad: datos.current_units?.temperature_2m ?? '°C'
    };
  }
  render(datos) {
    const hora = datos.hora ? new Date(datos.hora).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' }) : 'Hora no disponible';
    return `<div class="weather-main"><div><div class="weather-place"><i class="bi bi-geo-alt-fill me-1"></i>Mocoa, Putumayo</div><div class="weather-desc">${escapeHTML(datos.descripcion)}</div><div class="weather-temp mt-2">${datos.temperatura}${escapeHTML(datos.unidad)}</div></div><div class="weather-symbol"><i class="bi ${escapeHTML(datos.icono)}" aria-hidden="true"></i></div></div><div class="weather-meta"><span><i class="bi bi-thermometer-half"></i>Sensación ${datos.sensacion}${escapeHTML(datos.unidad)}</span><span><i class="bi bi-droplet"></i>Humedad ${escapeHTML(datos.humedad)}%</span><span><i class="bi bi-wind"></i>Viento ${escapeHTML(datos.viento)} km/h</span></div><div class="weather-foot">Actualizado según la API: ${escapeHTML(hora)} · Fuente: Open-Meteo</div>`;
  }
}

/** Galería interactiva con filtros y modal navegable. */
class GaleriaInteractiva {
  #imagenes = [
    { titulo: 'Automóvil en estacionamiento', categoria: 'carros', etiqueta: 'Automóviles', src: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1000&q=85', alt: 'Automóvil estacionado, imagen ilustrativa' },
    { titulo: 'Zona de estacionamiento', categoria: 'espacios', etiqueta: 'Estacionamientos', src: 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1000&q=85', alt: 'Vista amplia de un estacionamiento, imagen ilustrativa' },
    { titulo: 'Vehículo de ciudad', categoria: 'carros', etiqueta: 'Automóviles', src: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=85', alt: 'Automóvil moderno, imagen ilustrativa' },
    { titulo: 'Motocicleta', categoria: 'motos', etiqueta: 'Motocicletas', src: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1000&q=85', alt: 'Motocicleta estacionada, imagen ilustrativa' },
    { titulo: 'Área de parqueo', categoria: 'espacios', etiqueta: 'Estacionamientos', src: 'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=1000&q=85', alt: 'Zona de parqueo con vehículos, imagen ilustrativa' },
    { titulo: 'Motocicleta en detalle', categoria: 'motos', etiqueta: 'Motocicletas', src: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1000&q=85', alt: 'Detalle de una motocicleta, imagen ilustrativa' },
    { titulo: 'Automóvil en carretera', categoria: 'carros', etiqueta: 'Automóviles', src: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1000&q=85', alt: 'Automóvil visto desde el frente, imagen ilustrativa' },
    { titulo: 'Estacionamiento urbano', categoria: 'espacios', etiqueta: 'Estacionamientos', src: 'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=1000&q=85', alt: 'Estacionamiento urbano, imagen ilustrativa' },
    { titulo: 'Motocicleta de turismo', categoria: 'motos', etiqueta: 'Motocicletas', src: 'https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?auto=format&fit=crop&w=1000&q=85', alt: 'Motocicleta para turismo, imagen ilustrativa' }
  ];
  #visibles = [...this.#imagenes];
  #indice = 0;
  #modal;
  inicializar() {
    const grid = document.getElementById('gallery-grid');
    if (!grid) return;
    this.#modal = document.getElementById('galleryModal') && window.bootstrap ? new bootstrap.Modal(document.getElementById('galleryModal')) : null;
    document.querySelectorAll('[data-gallery-filter]').forEach(button => button.addEventListener('click', () => {
      document.querySelectorAll('[data-gallery-filter]').forEach(b => { b.classList.toggle('active', b === button); b.setAttribute('aria-pressed', String(b === button)); });
      this.filtrar(button.dataset.galleryFilter);
    }));
    grid.addEventListener('click', event => {
      const button = event.target.closest('[data-gallery-index]');
      if (button) this.abrir(Number(button.dataset.galleryIndex));
    });
    grid.addEventListener('keydown', event => {
      if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-gallery-index]')) { event.preventDefault(); this.abrir(Number(event.target.dataset.galleryIndex)); }
    });
    document.getElementById('gallery-prev')?.addEventListener('click', () => this.navegar(-1));
    document.getElementById('gallery-next')?.addEventListener('click', () => this.navegar(1));
    document.addEventListener('keydown', event => {
      if (!document.getElementById('galleryModal')?.classList.contains('show')) return;
      if (event.key === 'ArrowLeft') this.navegar(-1);
      if (event.key === 'ArrowRight') this.navegar(1);
    });
    this.pintar();
  }
  filtrar(categoria) { this.#visibles = categoria === 'todos' ? [...this.#imagenes] : this.#imagenes.filter(img => img.categoria === categoria); this.pintar(); }
  pintar() {
    const grid = document.getElementById('gallery-grid');
    if (!grid) return;
    grid.innerHTML = this.#visibles.map((img, index) => `<div class="col-sm-6 col-lg-4"><article class="gallery-item" data-gallery-index="${index}" role="button" tabindex="0" aria-label="Ampliar: ${escapeHTML(img.titulo)}"><img src="${escapeHTML(img.src)}" alt="${escapeHTML(img.alt)}" loading="lazy"><button type="button" class="gallery-open" data-gallery-index="${index}" aria-label="Ampliar ${escapeHTML(img.titulo)}"><i class="bi bi-arrows-fullscreen"></i></button><div class="gallery-caption"><strong>${escapeHTML(img.titulo)}</strong><span>${escapeHTML(img.etiqueta)}</span></div></article></div>`).join('');
  }
  abrir(indice) { if (!this.#visibles.length) return; this.#indice = (indice + this.#visibles.length) % this.#visibles.length; this.actualizarModal(); this.#modal?.show(); }
  navegar(delta) { if (!this.#visibles.length) return; this.#indice = (this.#indice + delta + this.#visibles.length) % this.#visibles.length; this.actualizarModal(); }
  actualizarModal() {
    const img = this.#visibles[this.#indice];
    const photo = document.getElementById('galleryModalImage');
    if (!photo || !img) return;
    photo.src = img.src; photo.alt = img.alt;
    document.getElementById('galleryModalTitle').textContent = img.titulo;
    document.getElementById('galleryModalCaption').textContent = `${img.etiqueta} · Fotografía ilustrativa`;
    document.getElementById('gallery-modal-counter').textContent = `${this.#indice + 1} de ${this.#visibles.length}`;
  }
}

/** Formulario: validación nativa + reglas particulares sin simular un envío. */
class ValidadorContacto {
  #form;
  constructor(form) { this.#form = form; }
  inicializar() {
    if (!this.#form) return;
    const mensaje = this.#form.querySelector('#message');
    const contador = document.getElementById('message-counter');
    mensaje?.addEventListener('input', () => { if (contador) contador.textContent = `${mensaje.value.length}/1000`; });
    this.#form.querySelectorAll('input,select,textarea').forEach(campo => {
      campo.addEventListener('input', () => campo.classList.remove('is-invalid'));
      campo.addEventListener('change', () => campo.classList.remove('is-invalid'));
    });
    this.#form.addEventListener('submit', event => {
      event.preventDefault();
      const campos = [...this.#form.querySelectorAll('input:not([type="checkbox"]), select, textarea')];
      let valido = true;
      campos.forEach(campo => {
        let campoValido = campo.checkValidity();
        if (campo.id === 'full-name' && campo.value.trim().length < 3) campoValido = false;
        if (campo.id === 'message' && campo.value.trim().length < 10) campoValido = false;
        if (campo.id === 'phone' && campo.value.trim() !== '' && !/^[0-9+() .-]{7,20}$/.test(campo.value.trim())) campoValido = false;
        campo.classList.toggle('is-invalid', !campoValido);
        if (!campoValido) valido = false;
      });
      const privacidad = this.#form.querySelector('#privacy-check');
      privacidad.classList.toggle('is-invalid', !privacidad.checked);
      if (!privacidad.checked) valido = false;
      const feedback = document.getElementById('form-feedback');
      if (!valido) {
        feedback.className = 'alert alert-danger mb-0';
        feedback.textContent = 'Revisa los campos marcados. Corrige los datos antes de continuar.';
        const primero = this.#form.querySelector('.is-invalid');
        primero?.focus();
        return;
      }
      feedback.className = 'alert alert-success mb-0';
      feedback.textContent = 'Validación completada correctamente. No se enviaron ni almacenaron tus datos: este formulario es una demostración académica y requiere un backend para recibir mensajes.';
      feedback.focus?.();
    });
  }
}

function renderHeader() {
  const host = document.getElementById('site-header');
  if (!host) return;
  const page = document.body.dataset.page || '';
  const navItems = [
    ['inicio', 'Inicio', 'index.html'], ['nosotros', 'Nosotros', 'nosotros.html'], ['servicios', 'Servicios', 'servicios.html'], ['galeria', 'Galería', 'galeria.html'], ['contacto', 'Contacto', 'contacto.html']
  ];
  host.innerHTML = `<header class="site-header"><nav class="navbar navbar-expand-lg" aria-label="Navegación principal"><div class="container"><a class="navbar-brand d-flex align-items-center gap-2 me-lg-4" href="index.html" aria-label="Parqueadero Don Chucho, inicio"><span class="brand-mark"><i class="bi bi-car-front-fill"></i></span><span><span class="brand-name d-block">Don Chucho</span><span class="brand-subtitle">PARQUEADERO · PUTUMAYO</span></span></a><button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#main-nav" aria-controls="main-nav" aria-expanded="false" aria-label="Abrir menú"><span class="navbar-toggler-icon"></span></button><div class="collapse navbar-collapse" id="main-nav"><ul class="navbar-nav ms-auto align-items-lg-center">${navItems.map(([id,label,url]) => `<li class="nav-item"><a class="nav-link ${page === id ? 'active' : ''}" ${page === id ? 'aria-current="page"' : ''} href="${url}">${label}</a></li>`).join('')}<li class="nav-item ms-lg-2"><button class="theme-toggle" type="button" data-theme-toggle aria-label="Cambiar tema oscuro" title="Cambiar tema oscuro" aria-pressed="false"><i class="bi bi-moon-stars" aria-hidden="true"></i></button></li></ul></div></div></nav></header>`;
}

function renderFooter() {
  const host = document.getElementById('site-footer');
  if (!host) return;
  const year = new Date().getFullYear();
  host.innerHTML = `<footer class="site-footer"><div class="container"><div class="row g-4"><div class="col-lg-5"><a href="index.html" class="footer-brand d-inline-flex align-items-center gap-2"><span class="brand-mark"><i class="bi bi-car-front-fill"></i></span>Parqueadero Don Chucho</a><p class="footer-copy mt-3">Una propuesta digital para presentar servicios de estacionamiento, facilitar consultas y fortalecer la comunicación con la comunidad del Putumayo.</p><div class="footer-social mt-3"><a href="https://www.openstreetmap.org/search?query=Mocoa%2C%20Putumayo%2C%20Colombia" target="_blank" rel="noopener noreferrer" aria-label="Buscar Mocoa en OpenStreetMap"><i class="bi bi-geo-alt"></i></a><a href="contacto.html" aria-label="Ir a contacto"><i class="bi bi-envelope"></i></a></div></div><div class="col-6 col-lg-3"><h2 class="footer-title">Explora</h2><ul class="footer-links"><li><a href="index.html">Inicio</a></li><li><a href="nosotros.html">Nosotros</a></li><li><a href="servicios.html">Servicios</a></li><li><a href="galeria.html">Galería</a></li><li><a href="contacto.html">Contacto</a></li></ul></div><div class="col-6 col-lg-4"><h2 class="footer-title">Información</h2><ul class="footer-links"><li><i class="bi bi-geo-alt me-2"></i>Mocoa, Putumayo, Colombia</li><li><i class="bi bi-info-circle me-2"></i>Datos oficiales pendientes de confirmar</li><li><i class="bi bi-cloud-sun me-2"></i>Clima consultado mediante Open-Meteo</li></ul></div></div><div class="footer-bottom"><span>© ${year} Parqueadero Don Chucho · Proyecto académico.</span><span>No se gestionan reservas ni pagos en línea.</span></div></div></footer>`;
}

function inicializarCatalogo() {
  const catalogo = new CatalogoServicios();
  const home = document.getElementById('home-services');
  if (home) home.innerHTML = catalogo.obtenerTodos().slice(0, 3).map(servicio => servicio.renderCard()).join('');
  const lista = document.getElementById('service-list');
  if (lista) {
    const filtro = document.getElementById('service-filter');
    const render = () => { lista.innerHTML = catalogo.renderizar(filtro?.value || 'todos'); };
    filtro?.addEventListener('change', render);
    render();
    lista.addEventListener('click', event => {
      const boton = event.target.closest('[data-service-detail]');
      if (!boton) return;
      const servicio = catalogo.buscarPorNombre(boton.dataset.serviceDetail);
      if (!servicio) return;
      document.getElementById('serviceModalTitle').textContent = servicio.nombre;
      document.getElementById('serviceModalBody').innerHTML = `<div class="service-icon"><i class="bi ${escapeHTML(servicio.icono)}"></i></div><p>${escapeHTML(servicio.getDetalle())}</p><div class="alert alert-light border small mb-0"><i class="bi bi-info-circle me-1"></i>Información orientativa; confirma la oferta real con el establecimiento.</div>`;
      if (window.bootstrap) bootstrap.Modal.getOrCreateInstance(document.getElementById('serviceModal')).show();
    });
  }
  // Desde la portada, la tarjeta lleva al catálogo completo para consultar condiciones.
  if (home) home.addEventListener('click', event => {
    const boton = event.target.closest('[data-service-detail]');
    if (!boton) return;
    const servicio = catalogo.buscarPorNombre(boton.dataset.serviceDetail);
    if (!servicio) return;
    // En inicio se dirige al catálogo completo en lugar de crear una segunda modal.
    window.location.href = 'servicios.html';
  });
}

async function inicializarClima() {
  const target = document.getElementById('weather-card');
  if (!target) return;
  const mostrarError = (error) => {
    console.warn('No fue posible consultar el clima:', error);
    target.innerHTML = `<div class="d-flex align-items-start gap-3"><i class="bi bi-cloud-slash fs-2 text-secondary"></i><div><strong>No pudimos cargar el clima.</strong><p class="small text-secondary mt-1 mb-2">Verifica tu conexión o vuelve a intentarlo.</p><button type="button" class="btn btn-sm btn-outline-primary" id="retry-weather">Reintentar</button></div></div>`;
    target.querySelector('#retry-weather')?.addEventListener('click', inicializarClima, { once: true });
  };
  try {
    const datos = await new ServicioClima().consultar();
    target.innerHTML = new ServicioClima().render(datos);
  } catch (error) { mostrarError(error); }
}

function inicializarPreferencias() {
  const preferencias = new GestorPreferencias();
  document.querySelector('[data-theme-toggle]')?.addEventListener('click', () => preferencias.cambiar());
}

function iniciarAplicacion() {
  renderHeader();
  renderFooter();
  inicializarPreferencias();
  inicializarCatalogo();
  new GaleriaInteractiva().inicializar();
  new ValidadorContacto(document.getElementById('contact-form')).inicializar();
  inicializarClima();
}

document.addEventListener('DOMContentLoaded', iniciarAplicacion, { once: true });
