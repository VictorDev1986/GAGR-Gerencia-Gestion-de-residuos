(() => {
  'use strict';

  const FASES = [
    'Levantamiento de requerimientos',
    'Identificación de KPIs',
    'Revisión de fuentes de datos',
    'Análisis y perfilamiento de datos',
    'Limpieza y transformación de datos / ETL',
    'Modelado de datos',
    'Construcción de medidas e indicadores',
    'Diseño del tablero',
    'Desarrollo de visualizaciones',
    'Validación con responsable del contrato',
    'Ajustes',
    'Publicación y entrega',
  ];

  const STORAGE_KEY = new URLSearchParams(window.location.search).get('backend') === 'postgresql'
    ? 'gagr-cronograma-tableros-postgresql-v1'
    : 'gagr-cronograma-tableros-v5';
  const EDIT_KEY_STORAGE = 'gagr-cronograma-edit-key';
  const CONFIG = window.CRONOGRAMA_CONFIG || {};
  const POSTGRESQL_CONFIG = window.POSTGRESQL_CONFIG || {};
  const USING_POSTGRESQL = new URLSearchParams(window.location.search).get('backend') === 'postgresql';
  const POSTGRESQL_API_URL = String(POSTGRESQL_CONFIG.apiUrl || window.location.origin).trim().replace(/\/+$/, '');
  const POSTGRESQL_CONFIGURED = USING_POSTGRESQL && /^https?:\/\//i.test(POSTGRESQL_API_URL);
  const API_URL = String(CONFIG.apiUrl || '').trim();
  const HAS_REMOTE = USING_POSTGRESQL ? POSTGRESQL_CONFIGURED : Boolean(API_URL);
  const REFRESH_MS = Math.max(Number(CONFIG.refreshMs) || 60000, 15000);
  const PLAN_START = new Date('2026-09-21T00:00:00');
  const ESTADOS_TABLERO = ['Pendiente', 'En proceso', 'Completado', 'Bloqueado'];
  const CONTRATOS_EXCLUIDOS = new Set(['384-2025', '2509-2025', '840-2025', '306-2025', '411-2025']);
  const contratosIniciales = [
    { id: '457-2025', proyecto: 'UAESP', responsable: 'Gabriela Canal', fechaTerminacion: '2026-11-10', fechaInicioPlaneada: '2026-09-21', fechaFinPlaneada: '2026-09-23', semana: 1, prioridad: 'Alta', estado: 'En proceso', estadosFases: ['Completado', 'Completado', 'Completado', 'Completado', 'Completado', 'Completado', 'Completado', 'Completado', 'Completado', 'Completado', 'Completado', 'Pendiente'] },
    { id: '3799', proyecto: 'IDRD', responsable: 'Angie Totaitive / Geraldine Fonseca', fechaTerminacion: '2027-12-28', fechaInicioPlaneada: '2026-09-24', fechaFinPlaneada: '2026-09-28', semana: 1, prioridad: 'Alta', estado: 'Pendiente', estadosFases: ['Completado', 'Completado', 'Completado', 'En proceso', ...Array(8).fill('Pendiente')] },
    { id: '1475-2025', proyecto: 'PTAR El Salitre', responsable: 'Ancizar Ramirez', fechaTerminacion: '2027-09-30', fechaInicioPlaneada: '2026-09-29', fechaFinPlaneada: '2026-10-01', semana: 2, prioridad: 'Media', estado: 'Pendiente' },
    { id: '185-2025', proyecto: 'Desbuild Embajada', responsable: 'Rafael Eguiz Benitez', fechaTerminacion: '2027-04-30', fechaInicioPlaneada: '2026-10-02', fechaFinPlaneada: '2026-10-05', semana: 2, prioridad: 'Media', estado: 'Pendiente' },
    { id: '469-2024', proyecto: 'RENOBO', responsable: 'Guillermo Trejos', fechaTerminacion: '2026-12-05', fechaInicioPlaneada: '2026-10-06', fechaFinPlaneada: '2026-10-08', semana: 3, prioridad: 'Media', estado: 'Pendiente' },
    { id: '736-2025', proyecto: 'Fondo de desarrollo Local de Suba', responsable: 'Angie Alexandra Totaitive Beltran', fechaTerminacion: '2026-12-03', fechaInicioPlaneada: '2026-10-09', fechaFinPlaneada: '2026-10-12', semana: 3, prioridad: 'Media', estado: 'Pendiente' },
    { id: '2358-2025', proyecto: 'Soacha', responsable: 'Jaime Tovar', fechaTerminacion: '2026-11-29', fechaInicioPlaneada: '2026-10-13', fechaFinPlaneada: '2026-10-15', semana: 4, prioridad: 'Media', estado: 'Pendiente' },
    { id: '1668-2024', proyecto: 'Apoyo Labores Red Troncal EAAB', responsable: 'Ricardo Bermudez', fechaTerminacion: '2026-10-02', fechaInicioPlaneada: '2026-10-16', fechaFinPlaneada: '2026-10-19', semana: 4, prioridad: 'Alta', estado: 'Pendiente' },
    { id: '2949-2024', proyecto: 'Soacha Gerenciamiento', responsable: 'Jaime Tovar', fechaTerminacion: '2026-11-30', fechaInicioPlaneada: '2026-10-20', fechaFinPlaneada: '2026-10-22', semana: 5, prioridad: 'Media', estado: 'Pendiente' },
    { id: '1561-2026', proyecto: 'Idutaches', responsable: 'Juliana Pinzon', fechaTerminacion: '2026-12-31', fechaInicioPlaneada: '2026-11-03', fechaFinPlaneada: '2026-11-05', semana: 7, prioridad: 'Media', estado: 'Pendiente' },
    { id: '01-2025', proyecto: 'Arboretto', responsable: 'Ricardo Bermudez', fechaTerminacion: '2026-12-31', fechaInicioPlaneada: '2026-11-06', fechaFinPlaneada: '2026-11-09', semana: 7, prioridad: 'Media', estado: 'Pendiente' },
    { id: '18', proyecto: 'Maquinaria y mantenimiento GAGR', responsable: '', fechaTerminacion: '', fechaInicioPlaneada: '', fechaFinPlaneada: '', semana: 8, prioridad: 'Media', estado: 'Pendiente' },
    { id: '384-2025', proyecto: 'FDL Teusaquillo', responsable: '', fechaTerminacion: '', fechaInicioPlaneada: '2026-11-17', fechaFinPlaneada: '2026-11-19', semana: 9, prioridad: 'Media', estado: 'Pendiente de inicio' },
  ];

  const $ = (selector) => document.querySelector(selector);
  function incluirTablerosNuevos(datos) {
    const teusaquillo = datos.find((contrato) => contrato.id === '711-2026');
    if (teusaquillo && teusaquillo.estado === 'Pendiente') teusaquillo.estado = 'Pendiente de inicio';
    ['18', '711-2026'].forEach((id) => {
      if (datos.some((contrato) => contrato.id === id)) return;
      const contratoInicial = contratosIniciales.find((contrato) => contrato.id === id);
      if (contratoInicial) {
        datos.push({
          ...contratoInicial,
          fases: FASES.map((nombre) => ({ nombre, estado: 'Pendiente' })),
        });
      }
    });
    return datos;
  }

  const cloneIniciales = () => contratosIniciales.map((contrato) => ({ ...contrato, fases: FASES.map((nombre, index) => ({ nombre, estado: contrato.estadosFases?.[index] || 'Pendiente' })) }));
  let contratos = cargarContratos();
  let chart;
  let contratoDetalleId = null;
  let filtroEstado = 'Todos';
  let editKey = sessionStorage.getItem(EDIT_KEY_STORAGE) || '';
  let hayCambiosPendientes = false;
  let postgresUser = null;

  function cargarContratos() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (Array.isArray(saved) && saved.length) return aplicarOrdenCronograma(incluirTablerosNuevos(saved));
    } catch (error) {
      console.warn('No fue posible leer el cronograma guardado.', error);
    }
    return aplicarOrdenCronograma(cloneIniciales());
  }

  function aplicarOrdenCronograma(datos) {
    datos = datos.filter((contrato) => !CONTRATOS_EXCLUIDOS.has(contrato.id));
    const calendario = {
      '457-2025': ['2026-09-21', '2026-09-27', 1],
      '3799': ['2026-09-21', '2026-09-27', 1],
      '1475-2025': ['2026-09-28', '2026-10-04', 2],
      '185-2025': ['2026-09-28', '2026-10-04', 2],
      '469-2024': ['2026-10-05', '2026-10-11', 3],
      '736-2025': ['2026-10-05', '2026-10-11', 3],
      '2358-2025': ['2026-10-12', '2026-10-18', 4],
      '1668-2024': ['2026-10-12', '2026-10-18', 4],
      '2949-2024': ['2026-10-19', '2026-10-25', 5],
      '1561-2026': ['2026-11-02', '2026-11-08', 7],
      '01-2025': ['2026-11-02', '2026-11-08', 7],
      '18': ['2026-11-09', '2026-11-15', 8],
      '711-2026': ['2026-11-17', '2026-11-19', 9],
    };
    datos.forEach((contrato) => {
      const fechas = calendario[contrato.id];
      if (!fechas) return;
      [contrato.fechaInicioPlaneada, contrato.fechaFinPlaneada, contrato.semana] = fechas;
    });
    const renobo = datos.find((contrato) => contrato.id === '469-2024');
    const arboretto = datos.find((contrato) => contrato.id === '01-2025');
    if (!renobo || !arboretto) return datos;

    if (arboretto.fechaInicioPlaneada === '2026-10-13' && renobo.fechaInicioPlaneada === '2026-10-20') {
      [renobo.fechaInicioPlaneada, arboretto.fechaInicioPlaneada] = [arboretto.fechaInicioPlaneada, renobo.fechaInicioPlaneada];
      [renobo.fechaFinPlaneada, arboretto.fechaFinPlaneada] = [arboretto.fechaFinPlaneada, renobo.fechaFinPlaneada];
      [renobo.semana, arboretto.semana] = [arboretto.semana, renobo.semana];
    }

    const ids = ['469-2024', '736-2025', '01-2025'];
    const suba = datos.find((contrato) => contrato.id === '736-2025');
    if (!suba) return datos;
    const posiciones = ids.map((id) => datos.findIndex((contrato) => contrato.id === id));
    const insercion = Math.min(...posiciones);
    posiciones.sort((a, b) => b - a).forEach((indice) => datos.splice(indice, 1));
    datos.splice(insercion, 0, renobo, suba, arboretto);

    const apoyoRedTroncal = datos.find((contrato) => contrato.id === '1668-2024');
    const soacha = datos.find((contrato) => contrato.id === '2358-2025');
    if (apoyoRedTroncal && soacha) {
      datos.splice(datos.indexOf(apoyoRedTroncal), 1);
      datos.splice(datos.indexOf(soacha) + 1, 0, apoyoRedTroncal);
    }

    datos.splice(datos.indexOf(arboretto), 1);
    datos.push(arboretto);

    const ordenCronograma = ['457-2025', '3799', '1475-2025', '185-2025', '469-2024', '736-2025', '2358-2025', '1668-2024', '2949-2024', '1561-2026', '01-2025', '18', '711-2026'];
    datos.sort((a, b) => ordenCronograma.indexOf(a.id) - ordenCronograma.indexOf(b.id));

    return datos;
  }

  function guardarContratos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contratos));
  }

  function puedeEditar() {
    if (USING_POSTGRESQL) return ['admin', 'editor'].includes(postgresUser?.role);
    return !API_URL || Boolean(editKey);
  }

  function normalizarContratos(datos) {
    if (!Array.isArray(datos)) return [];
    return datos.filter((contrato) => contrato && contrato.id && !CONTRATOS_EXCLUIDOS.has(contrato.id)).map((contrato) => ({
      ...contrato,
      proyecto: contrato.id === '01-2025' ? 'Arboretto' : contrato.proyecto,
      responsable: contrato.id === '1668-2024' ? 'Ricardo Bermudez' : contrato.responsable,
      semana: Number(contrato.semana) || 0,
      fases: FASES.map((nombre, index) => ({
        nombre,
        estado: ESTADOS_TABLERO.includes(contrato.fases?.[index]?.estado) ? contrato.fases[index].estado : 'Pendiente',
      })),
    }));
  }

  function actualizarEstadoSincronizacion(texto, tono = '') {
    const indicador = $('#sync-status');
    if (!indicador) return;
    indicador.textContent = texto;
    indicador.dataset.tone = tono;
  }

  function actualizarUltimaActualizacion(fecha) {
    const valor = fecha ? new Date(fecha) : new Date();
    const valida = !Number.isNaN(valor.getTime()) ? valor : new Date();
    $('#last-updated').textContent = new Intl.DateTimeFormat('es-CO', {
      day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
    }).format(valida);
  }

  async function solicitarAPI(payload) {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow',
    });
    if (!response.ok) throw new Error(`Error HTTP ${response.status}`);
    const resultado = await response.json();
    if (!resultado.ok) throw new Error(resultado.error || 'La operacion no pudo completarse.');
    return resultado;
  }

  async function cargarContratosRemotos({ silencioso = false } = {}) {
    if (!HAS_REMOTE || hayCambiosPendientes) return;
    if (USING_POSTGRESQL) {
      await cargarContratosPostgresql({ silencioso });
      return;
    }
    if (!silencioso) actualizarEstadoSincronizacion('Consultando Google Sheets…');
    try {
      const response = await fetch(`${API_URL}?t=${Date.now()}`, { cache: 'no-store', redirect: 'follow' });
      if (!response.ok) throw new Error(`Error HTTP ${response.status}`);
      const resultado = await response.json();
      if (!resultado.ok) throw new Error(resultado.error || 'No fue posible leer Google Sheets.');
      const remotos = aplicarOrdenCronograma(incluirTablerosNuevos(normalizarContratos(resultado.data)));
      if (remotos.length) {
        contratos = remotos;
        guardarContratos();
        renderTodo();
      }
      actualizarUltimaActualizacion(resultado.updatedAt);
      actualizarEstadoSincronizacion(remotos.length ? 'Sincronizado con Google Sheets' : 'Google Sheets conectado · sin datos');
    } catch (error) {
      console.warn('No fue posible sincronizar el cronograma.', error);
      actualizarEstadoSincronizacion('Sin conexión · mostrando respaldo local', 'error');
    }
  }

  async function guardarContratosRemotos() {
    if (!HAS_REMOTE) return;
    if (USING_POSTGRESQL) {
      await guardarContratosPostgresql();
      return;
    }
    if (!editKey) throw new Error('Debes habilitar la edicion antes de guardar.');
    actualizarEstadoSincronizacion('Guardando en Google Sheets…');
    const resultado = await solicitarAPI({ action: 'save', key: editKey, contratos });
    hayCambiosPendientes = false;
    actualizarUltimaActualizacion(resultado.updatedAt);
    actualizarEstadoSincronizacion('Cambios guardados en Google Sheets');
  }

  async function habilitarEdicion() {
    if (USING_POSTGRESQL) {
      await habilitarEdicionPostgresql();
      return;
    }
    if (!API_URL) return;
    const clave = window.prompt('Ingresa la clave privada de edición:');
    if (!clave) return;
    actualizarEstadoSincronizacion('Validando clave…');
    try {
      await solicitarAPI({ action: 'auth', key: clave.trim() });
      editKey = clave.trim();
      sessionStorage.setItem(EDIT_KEY_STORAGE, editKey);
      actualizarModoEdicion();
      actualizarEstadoSincronizacion('Edición habilitada · Google Sheets conectado');
      if (contratoDetalleId) renderDetalleContrato();
    } catch (error) {
      editKey = '';
      sessionStorage.removeItem(EDIT_KEY_STORAGE);
      actualizarEstadoSincronizacion('Clave incorrecta · modo consulta', 'error');
      window.alert(error.message);
    }
  }

  function actualizarModoEdicion() {
    const boton = $('#enable-edit');
    if (!boton) return;
    if (USING_POSTGRESQL) {
      boton.hidden = true;
      return;
    }
    if (!API_URL) {
      boton.hidden = true;
      return;
    }
    boton.hidden = Boolean(editKey);
  }

  async function solicitarPostgresql(path, options = {}) {
    const response = await fetch(`${POSTGRESQL_API_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      cache: 'no-store',
    });
    const resultado = await response.json().catch(() => ({}));
    if (!response.ok || !resultado.ok) {
      const error = new Error(resultado.error || `Error HTTP ${response.status}`);
      error.status = response.status;
      throw error;
    }
    return resultado;
  }

  async function habilitarEdicionPostgresql() {
    window.alert(puedeEditar()
      ? 'Tu sesión ya tiene permisos de edición.'
      : 'Tu usuario tiene acceso de consulta. Solicita el rol editor o administrador.');
  }

  async function cargarContratosPostgresql({ silencioso = false } = {}) {
    if (!POSTGRESQL_CONFIGURED) return;
    if (!silencioso) actualizarEstadoSincronizacion('Consultando PostgreSQL…');
    try {
      const resultado = await solicitarPostgresql('/api/contracts');
      const remotos = aplicarOrdenCronograma(incluirTablerosNuevos(normalizarContratos(resultado.data)));
      if (remotos.length) {
        contratos = remotos;
        guardarContratos();
        renderTodo();
      }
      actualizarUltimaActualizacion(resultado.updatedAt);
      actualizarEstadoSincronizacion(remotos.length ? 'Sincronizado con PostgreSQL' : 'PostgreSQL conectado · sin datos');
    } catch (error) {
      console.warn('No fue posible sincronizar con PostgreSQL.', error);
      actualizarEstadoSincronizacion('Sin conexión a PostgreSQL · mostrando respaldo local', 'error');
    }
  }

  async function guardarContratosPostgresql() {
    if (!puedeEditar()) throw new Error('Tu usuario no tiene permisos de edición.');
    actualizarEstadoSincronizacion('Guardando en PostgreSQL…');
    try {
      const resultado = await solicitarPostgresql('/api/contracts', {
        method: 'PUT',
        body: JSON.stringify({ contratos }),
      });
      hayCambiosPendientes = false;
      actualizarUltimaActualizacion(resultado.updatedAt);
      actualizarEstadoSincronizacion('Cambios guardados en PostgreSQL');
    } catch (error) {
      if (error.status === 401) window.location.replace(`/login.html?next=${encodeURIComponent(location.pathname + location.search)}`);
      throw error;
    }
  }

  function calcularProgreso(contrato) {
    const fases = contrato.fases || [];
    return fases.length ? Math.round(fases.filter((fase) => fase.estado === 'Completado').length / fases.length * 100) : 0;
  }

  function estadoCalculado(contrato) {
    const progreso = calcularProgreso(contrato);
    if (progreso === 100) return 'Completado';
    if (progreso > 0) return 'En desarrollo';
    if (contrato.estado === 'Pendiente de inicio') return 'Pendiente de inicio';
    return contrato.estado === 'Bloqueado' ? 'Bloqueado' : 'Pendiente';
  }

  function estadoContrato(fechaTerminacion) {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fin = new Date(`${fechaTerminacion}T00:00:00`);
    const dias = Math.ceil((fin - hoy) / 86400000);
    if (dias < 0) return { label: 'Contrato finalizado', tone: 'finalizado' };
    if (dias <= 30) return { label: 'Próximo a finalizar', tone: 'alerta' };
    return { label: 'Vigente', tone: 'vigente' };
  }

  function formatDate(date, options = { day: '2-digit', month: 'short' }) {
    if (!date) return '—';
    const parsed = new Date(`${date}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return '—';
    return new Intl.DateTimeFormat('es-CO', options).format(parsed).replace('.', '');
  }

  function formatRange(start, end) {
    return `${formatDate(start)} - ${formatDate(end)}`;
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character]));
  }

  function statusBadge(status) {
    const tone = status.toLowerCase().replace(' ', '-').replace('ó', 'o');
    return `<span class="status-badge status-${tone}"><span class="status-dot"></span>${escapeHTML(status)}</span>`;
  }

  function renderKPIs() {
    const total = contratos.length;
    const completados = contratos.filter((contrato) => estadoCalculado(contrato) === 'Completado').length;
    const desarrollo = contratos.filter((contrato) => estadoCalculado(contrato) === 'En desarrollo').length;
    const pendientes = contratos.filter((contrato) => ['Pendiente', 'Pendiente de inicio'].includes(estadoCalculado(contrato))).length;
    const avance = total ? Math.round(contratos.reduce((sum, contrato) => sum + calcularProgreso(contrato), 0) / total) : 0;
    [['total', total], ['completed', completados], ['progress', desarrollo], ['pending', pendientes], ['overall', `${avance}%`]].forEach(([id, value]) => { $(`#kpi-${id}`).textContent = value; });
    $('#overall-progress').style.width = `${avance}%`;
    $('#overall-progress-label').textContent = `${avance}%`;
  }

  function groupedWeeks() {
    return [...new Set(contratos.map((contrato) => contrato.semana))].sort((a, b) => a - b).map((semana) => ({ semana, contratos: contratos.filter((contrato) => contrato.semana === semana).sort((a, b) => a.fechaInicioPlaneada.localeCompare(b.fechaInicioPlaneada)) }));
  }

  function renderCronograma() {
    const container = $('#weekly-plan');
    container.innerHTML = groupedWeeks().map(({ semana, contratos: weekContracts }) => {
      const avances = weekContracts.map(calcularProgreso);
      const avance = Math.round(avances.reduce((sum, value) => sum + value, 0) / (avances.length || 1));
      return `<article class="week-card"><div class="week-heading"><div><span class="eyebrow">SEMANA ${semana}</span><h3>${formatRange(weekContracts[0].fechaInicioPlaneada, weekContracts[weekContracts.length - 1].fechaFinPlaneada)}</h3></div><strong>${avance}%</strong></div><div class="week-bar"><span style="width:${avance}%"></span></div><div class="week-contracts">${weekContracts.map((contrato) => `<button class="week-contract" type="button" data-detail="${escapeHTML(contrato.id)}"><span class="week-contract-number">${String(contrato.semana).padStart(2, '0')}</span><span><strong>${escapeHTML(contrato.proyecto)}</strong><small>${escapeHTML(contrato.id)} · ${calcularProgreso(contrato)}% avance</small></span><i data-lucide="arrow-up-right"></i></button>`).join('')}</div><div class="week-footer"><span>${weekContracts.length} ${weekContracts.length === 1 ? 'contrato asignado' : 'contratos asignados'}</span><span>${statusBadge(avance === 100 ? 'Completado' : avance > 0 ? 'En desarrollo' : 'Pendiente')}</span></div></article>`;
    }).join('');
    bindDetailButtons(container);
    renderIcons();
  }

  function renderTable() {
    const filter = filtroEstado;
    const search = $('#contract-search').value.trim().toLocaleLowerCase('es');
    const sort = $('#sort-by').value;
    let visible = contratos.filter((contrato) => {
      const estado = estadoCalculado(contrato);
      const matchesFilter = filter === 'Todos' || estado === filter;
      const matchesSearch = `${contrato.id} ${contrato.proyecto} ${contrato.responsable}`.toLocaleLowerCase('es').includes(search);
      return matchesFilter && matchesSearch;
    });
    visible.sort((a, b) => sort === 'terminacion' ? a.fechaTerminacion.localeCompare(b.fechaTerminacion) : sort === 'avance' ? calcularProgreso(b) - calcularProgreso(a) : sort === 'prioridad' ? a.prioridad.localeCompare(b.prioridad) : a.semana - b.semana);
    $('#table-count').textContent = `${visible.length} de ${contratos.length}`;
    $('#contracts-table-body').innerHTML = visible.length ? visible.map((contrato) => {
      const estado = estadoCalculado(contrato);
      const contractual = estadoContrato(contrato.fechaTerminacion);
      const progreso = calcularProgreso(contrato);
      return `<tr><td><strong>${escapeHTML(contrato.id)}</strong><small>${escapeHTML(contrato.prioridad)} prioridad</small></td><td><strong>${escapeHTML(contrato.proyecto)}</strong><small>${escapeHTML(contrato.responsable)}</small></td><td><span class="week-tag">S${contrato.semana}</span></td><td>${formatDate(contrato.fechaInicioPlaneada)}</td><td>${formatDate(contrato.fechaFinPlaneada)}</td><td><span class="contract-date">${formatDate(contrato.fechaTerminacion, { day: '2-digit', month: 'short', year: 'numeric' })}</span><small class="contract-status ${contractual.tone}">${contractual.label}</small></td><td>${statusBadge(estado)}</td><td><div class="table-progress"><div><span style="width:${progreso}%"></span></div><strong>${progreso}%</strong></div></td><td><button class="detail-button" type="button" data-detail="${escapeHTML(contrato.id)}"><i data-lucide="scan-eye"></i><span>Ver detalle</span></button></td></tr>`;
    }).join('') : '<tr><td class="empty-table" colspan="9">No hay contratos que coincidan con los filtros.</td></tr>';
    bindDetailButtons($('#contracts-table-body'));
    renderIcons();
  }

  function renderChart() {
    const labels = contratos.map((contrato) => contrato.proyecto);
    const values = contratos.map(calcularProgreso);
    if (!window.Chart) return;
    if (chart) chart.destroy();
    chart = new Chart($('#progress-chart'), { type: 'bar', data: { labels, datasets: [{ label: 'Avance', data: values, backgroundColor: values.map((value) => value === 100 ? '#4CAF50' : value > 0 ? '#FA7C0D' : '#cad4df'), borderRadius: 5, barThickness: 18 }] }, options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (context) => ` ${context.raw}%` } } }, scales: { x: { beginAtZero: true, max: 100, grid: { color: '#e8edf2' }, ticks: { callback: (value) => `${value}%`, color: '#8090a2', font: { family: 'DM Sans' } } }, y: { grid: { display: false }, ticks: { color: '#33455d', font: { family: 'DM Sans', size: 11 } } } } } });
  }

  function renderGantt() {
    const maxWeek = Math.max(...contratos.map((contrato) => contrato.semana));
    $('#gantt-head').innerHTML = `<span>Proyecto</span>${Array.from({ length: maxWeek }, (_, index) => `<span>S${index + 1}</span>`).join('')}`;
    $('#gantt-body').innerHTML = contratos.map((contrato) => `<div class="gantt-row"><strong title="${escapeHTML(contrato.proyecto)}">${escapeHTML(contrato.proyecto)}</strong>${Array.from({ length: maxWeek }, (_, index) => `<span class="gantt-cell ${index + 1 === contrato.semana ? 'active' : ''}" title="Semana ${index + 1}"></span>`).join('')}</div>`).join('');
  }

  function renderTodo() {
    renderKPIs();
    renderCronograma();
    renderTable();
    renderChart();
    renderGantt();
  }

  function renderDetalleContrato() {
    const contrato = contratos.find((item) => item.id === contratoDetalleId);
    if (!contrato) return;
    const progreso = calcularProgreso(contrato);
    $('#detail-contract-id').textContent = `Contrato ${contrato.id}`;
    $('#detail-project').textContent = contrato.proyecto;
    $('#detail-responsible').textContent = contrato.responsable;
    $('#detail-progress').textContent = `${progreso}%`;
    $('#detail-progress-bar').style.width = `${progreso}%`;
    $('#detail-status').innerHTML = statusBadge(estadoCalculado(contrato));
    $('#detail-phases').innerHTML = contrato.fases.map((fase, index) => `<div class="phase-row"><span class="phase-number">${String(index + 1).padStart(2, '0')}</span><span class="phase-name">${escapeHTML(fase.nombre)}</span><select class="phase-select phase-${fase.estado.toLowerCase().replace(' ', '-')}" data-phase="${index}" aria-label="Estado de ${escapeHTML(fase.nombre)}" ${puedeEditar() ? '' : 'disabled'}>${ESTADOS_TABLERO.map((estado) => `<option ${estado === fase.estado ? 'selected' : ''}>${estado}</option>`).join('')}</select></div>`).join('');
    $('#detail-modal').classList.add('open');
    $('#detail-modal').setAttribute('aria-hidden', 'false');
    renderIcons();
  }

  function bindDetailButtons(container) {
    container.querySelectorAll('[data-detail]').forEach((button) => button.addEventListener('click', () => { contratoDetalleId = button.dataset.detail; renderDetalleContrato(); }));
  }

  function renderIcons() {
    window.lucide?.createIcons({ attrs: { 'stroke-width': 1.8 } });
  }

  function hidePageLoader() {
    const loader = $('#page-loader');
    if (!loader) return;
    loader.classList.add('is-hidden');
    loader.setAttribute('aria-hidden', 'true');
  }

  function exportarPDF() {
    if (!window.jspdf?.jsPDF) {
      window.alert('No fue posible cargar el generador de PDF. Verifica tu conexión a internet.');
      return;
    }
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const avance = contratos.length ? Math.round(contratos.reduce((sum, contrato) => sum + calcularProgreso(contrato), 0) / contratos.length) : 0;
    const orange = [250, 124, 13];
    pdf.setFillColor(11, 23, 43);
    pdf.rect(0, 0, 297, 27, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(18);
    pdf.text('Cronograma de Desarrollo de Tableros', 14, 12);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.text('Seguimiento de proyectos de Analítica de Datos · Gerencia de Aguas y Gestión de Residuos', 14, 19);
    pdf.text(`Generado: ${new Intl.DateTimeFormat('es-CO', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date())}`, 205, 16);
    pdf.setTextColor(35, 52, 76);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(11);
    pdf.text(`Avance general: ${avance}%`, 14, 37);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.text(`${contratos.length} contratos · ${groupedWeeks().length} semanas planificadas · Incluye fines de semana`, 14, 43);
    pdf.setFillColor(229, 235, 240);
    pdf.roundedRect(14, 47, 269, 5, 2, 2, 'F');
    pdf.setFillColor(...orange);
    pdf.roundedRect(14, 47, 269 * avance / 100, 5, 2, 2, 'F');
    pdf.autoTable({
      startY: 59,
      head: [['Contrato', 'Proyecto', 'Responsable', 'Semana', 'Inicio', 'Fin', 'Terminación', 'Estado', 'Avance']],
      body: contratos.map((contrato) => [contrato.id, contrato.proyecto, contrato.responsable, `S${contrato.semana}`, formatDate(contrato.fechaInicioPlaneada), formatDate(contrato.fechaFinPlaneada), formatDate(contrato.fechaTerminacion, { day: '2-digit', month: 'short', year: 'numeric' }), estadoCalculado(contrato), `${calcularProgreso(contrato)}%`]),
      theme: 'grid',
      styles: { font: 'helvetica', fontSize: 7.5, textColor: [50, 67, 87], cellPadding: 3, lineColor: [225, 232, 238], lineWidth: .2 },
      headStyles: { fillColor: [0, 119, 182], textColor: [255, 255, 255], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [248, 250, 251] },
      columnStyles: { 0: { cellWidth: 25 }, 1: { cellWidth: 42 }, 2: { cellWidth: 48 }, 3: { cellWidth: 15 }, 4: { cellWidth: 22 }, 5: { cellWidth: 22 }, 6: { cellWidth: 27 }, 7: { cellWidth: 28 }, 8: { cellWidth: 18, halign: 'right' } },
      didDrawPage: (data) => { pdf.setFontSize(8); pdf.setTextColor(120, 135, 150); pdf.text('Gerencia de Aguas y Gestión de Residuos · Plan de trabajo de tableros', 14, 202); pdf.text(`Página ${data.pageNumber}`, 270, 202); },
    });
    pdf.save('plan-trabajo-tableros-2026-09-21.pdf');
  }

  async function actualizarFase(index, estado) {
    const contrato = contratos.find((item) => item.id === contratoDetalleId);
    if (!contrato) return;
    if (!puedeEditar()) {
      window.alert('Habilita la edición con tu clave privada antes de cambiar una fase.');
      return;
    }
    contrato.fases[index].estado = estado;
    contrato.estado = estado === 'Bloqueado' ? 'Bloqueado' : estadoCalculado(contrato);
    hayCambiosPendientes = HAS_REMOTE;
    guardarContratos();
    renderTodo();
    renderDetalleContrato();
    try {
      await guardarContratosRemotos();
    } catch (error) {
      console.error('El cambio quedo guardado solo en este navegador.', error);
      if (/clave/i.test(error.message)) {
        editKey = '';
        sessionStorage.removeItem(EDIT_KEY_STORAGE);
        actualizarModoEdicion();
        renderDetalleContrato();
      }
      actualizarEstadoSincronizacion('Cambio pendiente · no se pudo sincronizar', 'error');
      const destino = USING_POSTGRESQL ? 'PostgreSQL' : 'Google Sheets';
      window.alert(`El cambio quedó guardado localmente, pero no llegó a ${destino}. ${error.message}`);
    }
  }

  function bindEvents() {
    $('#sort-by').addEventListener('change', renderTable);
    $('#contract-search').addEventListener('input', renderTable);
    document.querySelectorAll('.filter-tab').forEach((button) => button.addEventListener('click', () => {
      filtroEstado = button.dataset.filter;
      document.querySelectorAll('.filter-tab').forEach((item) => item.classList.toggle('active', item === button));
      renderTable();
    }));
    $('#close-detail').addEventListener('click', closeModal);
    $('#detail-modal').addEventListener('click', (event) => { if (event.target === $('#detail-modal')) closeModal(); });
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeModal(); });
    $('#detail-phases').addEventListener('change', (event) => { if (event.target.matches('.phase-select')) actualizarFase(Number(event.target.dataset.phase), event.target.value); });
    $('#export-pdf').addEventListener('click', exportarPDF);
    $('#enable-edit').addEventListener('click', habilitarEdicion);
  }

  function closeModal() {
    $('#detail-modal').classList.remove('open');
    $('#detail-modal').setAttribute('aria-hidden', 'true');
    contratoDetalleId = null;
  }

  async function init() {
    if (USING_POSTGRESQL) {
      try {
        postgresUser = await window.GAGR_SESSION_READY;
      } catch {
        return;
      }
      document.querySelectorAll('a[href="./index.html"]').forEach((link) => {
        link.href = './index.html?backend=postgresql';
      });
    }
    actualizarUltimaActualizacion();
    $('#year').textContent = new Date().getFullYear();
    renderTodo();
    bindEvents();
    actualizarModoEdicion();
    actualizarEstadoSincronizacion(USING_POSTGRESQL
      ? (POSTGRESQL_CONFIGURED ? 'Conectando con PostgreSQL…' : 'Backend PostgreSQL sin configurar · respaldo local')
      : (API_URL ? 'Conectando con Google Sheets…' : 'Almacenamiento local'));
    renderIcons();
    requestAnimationFrame(hidePageLoader);
    setTimeout(hidePageLoader, 2500);
    await cargarContratosRemotos();
    if (HAS_REMOTE) setInterval(() => cargarContratosRemotos({ silencioso: true }), REFRESH_MS);
  }

  window.cargarContratos = cargarContratos;
  window.guardarContratos = guardarContratos;
  window.cargarContratosRemotos = cargarContratosRemotos;
  window.calcularProgreso = calcularProgreso;
  window.actualizarFase = actualizarFase;
  window.renderKPIs = renderKPIs;
  window.renderCronograma = renderCronograma;
  window.renderTabla = renderTable;
  window.renderGrafico = renderChart;
  window.renderDetalleContrato = renderDetalleContrato;
  init();
})();
