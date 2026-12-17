'use strict';
// Portal Corredor Vought Seguros - sistema de pruebas (sin dependencias, Node >= 18)
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data.json');
// FIND-07: el endpoint de reinicio de datos solo existe si se arranca con TEST_MODE=1 (entorno de pruebas)
const TEST_MODE = process.env.TEST_MODE === '1';
// FIND-06 [SUPUESTO]: bloqueo temporal por usuario tras N intentos fallidos consecutivos (valores configurables)
const LOGIN_MAX_FAILS = parseInt(process.env.LOGIN_MAX_FAILS || '5', 10);
const LOGIN_LOCK_MS = parseInt(process.env.LOGIN_LOCK_SECONDS || '60', 10) * 1000;
const loginIntentos = new Map(); // usuario(minúsculas) -> { fails, hasta }
const PUBLIC = path.join(__dirname, 'public');

// ---- Configuración de negocio (ver 05-requerimientos-ajustados.md) ----
const CORREDORES = [{ id: 1, usuario: 'corredor01', clave: 'Vought#2026', nombre: 'Corredor de pruebas' }];
const PLANES = {
  Basico: { nombre: 'Básico', prima: 480, beneficios: ['Responsabilidad civil frente a terceros', 'Defensa legal'] },
  Clasico: { nombre: 'Clásico', prima: 960, beneficios: ['Todo lo del Básico', 'Choque y robo total', 'Asistencia en carretera'] },
  Premium: { nombre: 'Premium', prima: 1800, beneficios: ['Todo lo del Clásico', 'Daños parciales', 'Auto de reemplazo', 'Cobertura de lunas'] },
};
const CATALOGO = {
  Toyota: ['Yaris', 'Corolla', 'Hilux'],
  Hyundai: ['Accent', 'Tucson'],
  Kia: ['Rio', 'Sportage'],
  Nissan: ['Versa', 'Kicks'],
};
const USOS = ['Particular', 'Comercial', 'Servicio público'];
// [SUPUESTO S-01] criterio de la tarjeta simulada
const TARJETAS_APROBADAS = ['4111111111111111', '5555555555554444'];
const MSG = {
  login: 'Usuario o contraseña incorrectos',
  loginBloqueado: 'Demasiados intentos fallidos. Espere un momento e intente nuevamente.',
  placaEmitida: 'La placa ya ha sido emitida',
  yaEmitida: 'Esta cotización ya fue emitida',
  noEncontrada: 'Cotización no encontrada',
  noSesion: 'Debe iniciar sesión',
  generico: 'No pudimos completar la operación. Intente nuevamente.',
  tarjetaRechazada: 'El pago con tarjeta fue rechazado. Puede reintentar con otra tarjeta.',
};

// ---- Persistencia simple en JSON ----
let db = { cotizaciones: [] };
try { db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch (_) { /* primera vez */ }
const save = () => fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));

const sessions = new Map(); // sid -> corredorId (sin expiración, RF-21)

// ---- Utilitarios ----
const normPlaca = (p) => String(p == null ? '' : p).trim().toUpperCase();
const isStr = (v) => typeof v === 'string';
const isIntStr = (v) => (typeof v === 'number' && Number.isInteger(v)) || (isStr(v) && /^-?\d+$/.test(v.trim()));
const toInt = (v) => parseInt(String(v).trim(), 10);

function randomUnique(prefixDigits, existsFn) {
  for (;;) {
    const n = crypto.randomInt(0, 10 ** prefixDigits);
    const s = String(n).padStart(prefixDigits, '0');
    if (!existsFn(s)) return s;
  }
}
const nuevoIdCotizacion = () => randomUnique(6, (s) => db.cotizaciones.some((c) => c.id === s));
const nuevoNroPoliza = () => 'POL-' + randomUnique(8, (s) => db.cotizaciones.some((c) => c.poliza === 'POL-' + s));

function validarPlaca(v) {
  const p = normPlaca(v);
  return /^[A-Z0-9]{6}$/.test(p) ? null : 'La placa debe tener 6 caracteres entre letras y números, sin símbolos';
}
const validarDni = (v) => (isStr(v) && /^\d{8}$/.test(v.trim()) ? null : 'El DNI debe tener 8 dígitos numéricos');
// FIND-05 [SUPUESTO]: los textos no admiten caracteres de control (NUL, saltos de línea, tabulaciones)
const reqTexto = (v, nombre, max = 80) => {
  if (!(isStr(v) && v.trim().length > 0 && v.trim().length <= max)) return `${nombre} es obligatorio (máximo ${max} caracteres)`;
  return /[\u0000-\u001F\u007F]/.test(v.trim()) ? `${nombre} contiene caracteres no permitidos` : null;
};
// FIND-05 [SUPUESTO]: la edad se escribe solo con dígitos, sin ceros a la izquierda (se ignoran espacios laterales)
const edadValida = (v) => {
  const n = typeof v === 'number' ? String(v) : (isStr(v) ? v.trim() : '');
  return /^[1-9]\d{0,2}$/.test(n) && parseInt(n, 10) > 18 && parseInt(n, 10) < 70;
};

function validarPago(medio, cuotas) {
  if (medio !== 'Contado' && medio !== 'Tarjeta') return 'Seleccione una forma de pago';
  if (medio === 'Tarjeta') {
    if (cuotas === undefined || cuotas === null || cuotas === '' || !isIntStr(cuotas)) return 'Seleccione el número de cuotas (0 a 10)';
    const n = toInt(cuotas);
    if (n < 0 || n > 10) return 'Las cuotas deben estar entre 0 y 10';
  }
  return null;
}

function validarTarjeta(t) {
  if (!t || typeof t !== 'object') return 'Ingrese los datos de la tarjeta';
  if (!isStr(t.numero) || !/^\d{16}$/.test(t.numero.replace(/\s/g, ''))) return 'El número de tarjeta debe tener 16 dígitos';
  if (reqTexto(t.titular, 'El titular', 60)) return 'El titular es obligatorio';
  const m = isStr(t.vencimiento) ? t.vencimiento.trim().match(/^(0[1-9]|1[0-2])\/(\d{2})$/) : null;
  if (!m) return 'El vencimiento debe tener formato MM/AA';
  const now = new Date();
  const anio = 2000 + parseInt(m[2], 10), mes = parseInt(m[1], 10);
  if (anio < now.getFullYear() || (anio === now.getFullYear() && mes < now.getMonth() + 1)) return 'La tarjeta está vencida';
  if (!isStr(t.cvv) || !/^\d{3}$/.test(t.cvv)) return 'El CVV debe tener 3 dígitos';
  return null;
}

// Vista pública: nunca incluye datos de tarjeta (RNF-02)
const vista = (c) => ({
  id: c.id, contratante: c.contratante, marca: c.marca, modelo: c.modelo, placa: c.placa, estado: c.estado,
  poliza: c.poliza || null, plan: c.plan, prima: PLANES[c.plan].prima, dni: c.dni, uso: c.uso, pasajeros: c.pasajeros,
  medioPago: c.medioPago, cuotas: c.cuotas, creadoEn: c.creadoEn, datosContratante: c.datosContratante || null,
});

const placaEmitidaPorOtra = (placa, exceptoId) =>
  db.cotizaciones.some((c) => c.estado === 'Emitida' && c.id !== exceptoId && normPlaca(c.placa) === normPlaca(placa));

// ---- HTTP helpers ----
function send(res, code, body, headers = {}) {
  const isObj = typeof body === 'object' && !Buffer.isBuffer(body);
  res.writeHead(code, { 'Content-Type': isObj ? 'application/json; charset=utf-8' : 'text/html; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(isObj ? JSON.stringify(body) : body);
}
const redirect = (res, to) => { res.writeHead(302, { Location: to, 'Cache-Control': 'no-store' }); res.end(); };
function readBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (d) => { raw += d; if (raw.length > 1e6) req.destroy(); });
    req.on('end', () => { try { resolve(raw ? JSON.parse(raw) : {}); } catch (_) { resolve(null); } });
  });
}
function sesion(req) {
  const m = (req.headers.cookie || '').match(/(?:^|;\s*)sid=([a-f0-9]+)/);
  if (!m || !sessions.has(m[1])) return null;
  return { sid: m[1], corredorId: sessions.get(m[1]) };
}

const MIME = { '.css': 'text/css', '.js': 'text/javascript', '.html': 'text/html', '.svg': 'image/svg+xml' };
const PAGINAS = { '/dashboard': 'dashboard.html', '/ventas': 'ventas.html', '/cotizar': 'cotizar.html' };

// ---- API ----
async function api(req, res, url) {
  const ses = sesion(req);
  const method = req.method;
  const p = url.pathname;

  if (p === '/api/login' && method === 'POST') {
    const b = await readBody(req);
    const clave = b && isStr(b.usuario) ? b.usuario.trim().toLowerCase().slice(0, 100) : '';
    const est = loginIntentos.get(clave) || { fails: 0, hasta: 0 };
    // El bloqueo aplica a cualquier usuario (exista o no) y también a credenciales correctas: no revela cuentas ni permite probar claves
    if (est.hasta > Date.now()) return send(res, 429, { error: MSG.loginBloqueado }, { 'Retry-After': String(Math.ceil((est.hasta - Date.now()) / 1000)) });
    const c = b && isStr(b.usuario) && isStr(b.clave) ? CORREDORES.find((x) => x.usuario === b.usuario && x.clave === b.clave) : null;
    if (!c) {
      est.fails += 1;
      if (est.fails >= LOGIN_MAX_FAILS) { est.hasta = Date.now() + LOGIN_LOCK_MS; est.fails = 0; }
      loginIntentos.set(clave, est);
      return send(res, 401, { error: MSG.login });
    }
    loginIntentos.delete(clave);
    const sid = crypto.randomBytes(24).toString('hex');
    sessions.set(sid, c.id);
    return send(res, 200, { ok: true, nombre: c.nombre }, { 'Set-Cookie': `sid=${sid}; HttpOnly; Path=/; SameSite=Lax` });
  }
  if (p === '/api/logout' && method === 'POST') {
    if (ses) sessions.delete(ses.sid);
    return send(res, 200, { ok: true }, { 'Set-Cookie': 'sid=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax' });
  }
  if (!ses) return send(res, 401, { error: MSG.noSesion });

  if (p === '/api/catalogo' && method === 'GET') return send(res, 200, { planes: PLANES, marcas: CATALOGO, usos: USOS });

  if (p === '/api/test/reset' && method === 'POST' && TEST_MODE) { // utilitario de QA: limpia datos (solo con TEST_MODE=1)
    db = { cotizaciones: [] }; save();
    return send(res, 200, { ok: true });
  }

  if (p === '/api/cotizaciones' && method === 'GET') {
    const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);
    const mias = db.cotizaciones.filter((c) => c.corredorId === ses.corredorId)
      .sort((a, b) => (a.seq < b.seq ? 1 : -1)); // fecha de creación descendente (seq monótono)
    const totalPages = Math.max(1, Math.ceil(mias.length / 10));
    const items = mias.slice((page - 1) * 10, page * 10).map(vista);
    return send(res, 200, { items, page, totalPages, total: mias.length });
  }

  if (p === '/api/cotizaciones' && method === 'POST') {
    const b = await readBody(req);
    if (!b) return send(res, 400, { error: MSG.generico });
    const err = validarPlaca(b.placa) || validarDni(b.dni) || reqTexto(b.nombre, 'El nombre') ||
      (PLANES[b.plan] ? null : 'Seleccione un plan') ||
      (CATALOGO[b.marca] ? null : 'Seleccione la marca') ||
      (CATALOGO[b.marca] && CATALOGO[b.marca].includes(b.modelo) ? null : 'Seleccione el modelo') ||
      (USOS.includes(b.uso) ? null : 'Seleccione el uso del vehículo') ||
      (isIntStr(b.pasajeros) && toInt(b.pasajeros) >= 1 && toInt(b.pasajeros) <= 8 ? null : 'Seleccione el número de pasajeros (1 a 8)') ||
      validarPago(b.medioPago, b.cuotas);
    if (err) return send(res, 400, { error: err });
    const now = new Date();
    const seq = (db.cotizaciones.reduce((m, c) => Math.max(m, c.seq), 0)) + 1;
    const c = {
      id: nuevoIdCotizacion(), seq, creadoEn: now.toISOString(), corredorId: ses.corredorId, estado: 'Cotizada', poliza: null,
      placa: normPlaca(b.placa), dni: b.dni.trim(), contratante: b.nombre.trim(), plan: b.plan, marca: b.marca, modelo: b.modelo,
      uso: b.uso, pasajeros: toInt(b.pasajeros), medioPago: b.medioPago, cuotas: b.medioPago === 'Tarjeta' ? toInt(b.cuotas) : null,
    };
    db.cotizaciones.push(c); save();
    return send(res, 201, vista(c));
  }

  const m = p.match(/^\/api\/cotizaciones\/([^/]+)(?:\/(validar-emision|emitir))?$/);
  if (m) {
    const c = db.cotizaciones.find((x) => x.id === m[1] && x.corredorId === ses.corredorId);
    if (!c) return send(res, 404, { error: MSG.noEncontrada }); // RNF-05: no revela existencia ajena
    if (!m[2] && method === 'GET') return send(res, 200, vista(c));

    // RN-02: bloqueo al clic en EMITIR
    if (m[2] === 'validar-emision' && method === 'GET') {
      if (c.estado === 'Emitida') return send(res, 409, { error: MSG.yaEmitida });
      if (placaEmitidaPorOtra(c.placa, c.id)) return send(res, 409, { error: MSG.placaEmitida });
      return send(res, 200, { ok: true, cotizacion: vista(c) });
    }

    if (m[2] === 'emitir' && method === 'POST') {
      const b = await readBody(req);
      if (!b) return send(res, 400, { error: MSG.generico });
      if (c.estado === 'Emitida') return send(res, 409, { error: MSG.yaEmitida }); // RN-06 (también doble envío)
      const d = b.contratante || {};
      const placa = b.placa === undefined ? c.placa : b.placa;
      let err = validarPlaca(placa) || validarDni(d.dni);
      if (!err && !(isStr(d.numero) && /^\d{9}$/.test(d.numero.trim()))) err = 'El número debe tener 9 dígitos numéricos';
      err = err || reqTexto(d.nombre, 'El nombre') || reqTexto(d.apellidos, 'Los apellidos');
      if (!err && !edadValida(d.edad)) err = 'La edad debe ser un número entero, mayor de 18 y menor de 70 años (sin ceros a la izquierda)';
      err = err || validarPago(b.medioPago, b.cuotas);
      if (!err && b.medioPago === 'Tarjeta') err = validarTarjeta(b.tarjeta);
      if (err) return send(res, 400, { error: err });

      // RN-07: la placa vigente en la emisión es la oficial. FIND-02: se valida ANTES de modificar la cotización,
      // así un intento bloqueado no altera sus datos.
      if (placaEmitidaPorOtra(normPlaca(placa), c.id)) return send(res, 409, { error: MSG.placaEmitida });
      c.placa = normPlaca(placa);

      c.medioPago = b.medioPago;
      c.cuotas = b.medioPago === 'Tarjeta' ? toInt(b.cuotas) : null;
      c.datosContratante = { dni: d.dni.trim(), numero: d.numero.trim(), nombre: d.nombre.trim(), apellidos: d.apellidos.trim(), edad: toInt(d.edad) };
      c.dni = c.datosContratante.dni;
      c.contratante = `${c.datosContratante.nombre} ${c.datosContratante.apellidos}`;

      let aprobado = true;
      if (b.medioPago === 'Tarjeta') aprobado = TARJETAS_APROBADAS.includes(b.tarjeta.numero.replace(/\s/g, '')); // tarjeta no se guarda
      if (aprobado) { c.estado = 'Emitida'; c.poliza = nuevoNroPoliza(); }
      else { c.estado = 'Rechazada'; c.poliza = null; }
      save();
      return send(res, aprobado ? 200 : 402, aprobado ? { ok: true, cotizacion: vista(c) } : { ok: false, error: MSG.tarjetaRechazada, cotizacion: vista(c) });
    }
  }
  return send(res, 404, { error: 'Recurso no encontrado' });
}

// ---- Servidor ----
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const p = url.pathname;
    if (p.startsWith('/api/')) return await api(req, res, url);

    if (p.startsWith('/static/')) {
      const f = path.join(PUBLIC, 'static', path.basename(p));
      if (!fs.existsSync(f)) return send(res, 404, 'No encontrado');
      res.writeHead(200, { 'Content-Type': (MIME[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(fs.readFileSync(f));
    }

    const ses = sesion(req);
    if (p === '/') return redirect(res, ses ? '/dashboard' : '/login');
    if (p === '/login') return ses ? redirect(res, '/dashboard') : send(res, 200, fs.readFileSync(path.join(PUBLIC, 'login.html')));

    // RF-02: todas las demás pantallas requieren sesión
    const isEmitir = /^\/emitir\/\d{6}$/.test(p);
    if (PAGINAS[p] || isEmitir) {
      if (!ses) return redirect(res, '/login');
      return send(res, 200, fs.readFileSync(path.join(PUBLIC, isEmitir ? 'emitir.html' : PAGINAS[p])));
    }
    return send(res, 404, '<h1>Página no encontrada</h1><a href="/">Volver</a>');
  } catch (e) {
    console.error(e);
    send(res, 500, { error: MSG.generico }); // RNF-04: sin detalles técnicos
  }
});

server.listen(PORT, () => console.log(`Portal Corredor Vought Seguros en http://localhost:${PORT}`));
