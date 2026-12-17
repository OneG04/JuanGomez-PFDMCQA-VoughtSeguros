'use strict';
// Ejecuta los casos de prueba verificables por HTTP contra el portal y escribe pruebas/api-results.json
// Uso: node casos-api.js [http://localhost:3055]
const fs = require('fs');
const path = require('path');
const B = process.argv[2] || 'http://localhost:3055';
let cookie = '';
let LOG = [];

// Anonimización (regla 2): contraseñas, tarjeta, CVV y cookies
const mask = (k, v) => {
  if (k === 'clave') return '***';
  if (k === 'numero' && typeof v === 'string' && /^\d{15,16}$/.test(v)) return '************' + v.slice(-4);
  if (k === 'cvv') return '***';
  return v;
};
const clone = (o) => (o === undefined ? undefined : JSON.parse(JSON.stringify(o, mask)));

async function call(p, method = 'GET', body, opts = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (cookie && !opts.noCookie) headers.Cookie = cookie;
  const r = await fetch(B + p, { method, redirect: 'manual', headers, body: body ? JSON.stringify(body) : undefined });
  const sc = r.headers.get('set-cookie');
  if (sc && sc.startsWith('sid=') && !sc.includes('Max-Age=0')) cookie = sc.split(';')[0];
  let d = {}; let raw = '';
  try { raw = await r.text(); d = JSON.parse(raw); } catch (_) { d = {}; }
  const loc = r.headers.get('location');
  LOG.push({ request: { method, url: p, body: clone(body), cookie: opts.noCookie ? 'ninguna' : (cookie ? 'sid=***' : 'ninguna') }, response: { status: r.status, location: loc || undefined, body: r.status < 300 || r.status >= 400 || !raw.startsWith('<') ? clone(d) : '[HTML]' } });
  return { s: r.status, d, loc };
}
const login = () => call('/api/login', 'POST', { usuario: 'corredor01', clave: 'Vought#2026' });
const reset = async () => { await login(); LOG = []; await call('/api/test/reset', 'POST'); LOG = []; };

const cot = (o = {}) => ({ placa: 'ABC123', dni: '45879632', nombre: 'Carlos Quispe Rojas', plan: 'Clasico', marca: 'Toyota', modelo: 'Yaris', uso: 'Particular', pasajeros: '4', medioPago: 'Contado', ...o });
const contr = (o = {}) => ({ dni: '45879632', numero: '987654321', nombre: 'Carlos', apellidos: 'Quispe Rojas', edad: '35', ...o });
const emi = (o = {}) => ({ medioPago: 'Contado', contratante: contr(), ...o });
const tj = (n, o = {}) => ({ numero: n, titular: 'CARLOS QUISPE', vencimiento: '12/30', cvv: '123', ...o });
const APR = '4111111111111111', REJ = '4000000000000002';
const mk = async (o) => (await call('/api/cotizaciones', 'POST', cot(o))).d;
const E = (id, o) => call(`/api/cotizaciones/${id}/emitir`, 'POST', emi(o));
const ok = (c, txt) => ({ pass: !!c, txt });

// [id, prioridad, titulo, esperado, datos, fn]
const CASES = [];
const T = (id, prio, titulo, esperado, datos, fn) => CASES.push({ id, prio, titulo, esperado, datos, fn });

// ----- Seguridad / acceso -----
T('TC-001', 'P2', 'Iniciar sesión con credenciales válidas', 'Se muestra el Dashboard', 'corredor01 / ***', async () => {
  const r = await login(); const p = await call('/dashboard');
  return ok(r.s === 200 && p.s === 200, `login HTTP ${r.s}; GET /dashboard con sesión HTTP ${p.s}`);
});
T('TC-002', 'P2', 'Rechazar contraseña incorrecta', 'Permanece en Login; mensaje genérico', 'corredor01 / Clave#999', async () => {
  const r = await call('/api/login', 'POST', { usuario: 'corredor01', clave: 'Clave#999' }, { noCookie: true });
  return ok(r.s === 401 && /incorrectos/.test(r.d.error), `HTTP ${r.s}; mensaje: "${r.d.error}"`);
});
T('TC-003', 'P2', 'Mismo mensaje con usuario inexistente', 'Mensaje idéntico al de contraseña incorrecta', 'noexiste99 / Vought#2026', async () => {
  const a = await call('/api/login', 'POST', { usuario: 'corredor01', clave: 'Clave#999' }, { noCookie: true });
  const b = await call('/api/login', 'POST', { usuario: 'noexiste99', clave: 'Vought#2026' }, { noCookie: true });
  return ok(b.s === 401 && a.d.error === b.d.error, `HTTP ${b.s}; "${a.d.error}" vs "${b.d.error}"`);
});
T('TC-006', 'P2', 'Acceso a pantallas por URL sin sesión', 'Redirige a Login', 'URLs /dashboard, /ventas, /cotizar, /emitir/123456 sin cookie', async () => {
  const res = [];
  for (const u of ['/dashboard', '/ventas', '/cotizar', '/emitir/123456']) { const r = await call(u, 'GET', undefined, { noCookie: true }); res.push(`${u}→${r.s} ${r.loc}`); }
  return ok(res.every((x) => /→302 \/login/.test(x)), res.join(' | '));
});
T('TC-007', 'P2', 'Inyección SQL en usuario', 'No ingresa; mensaje genérico; sin error técnico', "usuario ' OR 1=1 --", async () => {
  const r = await call('/api/login', 'POST', { usuario: "' OR 1=1 --", clave: 'x' }, { noCookie: true });
  return ok(r.s === 401 && !/sql|stack|error at/i.test(JSON.stringify(r.d)), `HTTP ${r.s}; "${r.d.error}"`);
});

// ----- Bandeja (API) -----
T('TC-011', 'P2', 'Orden descendente por fecha de creación', 'Cot-3, Cot-2, Cot-1', '3 cotizaciones creadas en orden', async () => {
  await reset(); const a = await mk({ placa: 'AAA111' }), b = await mk({ placa: 'BBB222' }), c = await mk({ placa: 'CCC333' });
  const r = await call('/api/cotizaciones'); const ids = r.d.items.map((x) => x.id);
  return ok(JSON.stringify(ids) === JSON.stringify([c.id, b.id, a.id]), `orden devuelto: ${ids.join(', ')} (creadas: ${a.id}, ${b.id}, ${c.id})`);
});
for (const [id, n, p1, pags] of [['TC-012', 9, 9, 1], ['TC-013', 10, 10, 1], ['TC-014', 11, 10, 2]]) {
  T(id, 'P2', `Paginación con ${n} cotizaciones`, n === 11 ? 'Pág.1: 10; pág.2: 1' : `${n} filas; 1 sola página`, `${n} cotizaciones`, async () => {
    await reset(); for (let i = 0; i < n; i++) await mk({ placa: 'PG' + String(i).padStart(4, '0') });
    const r1 = await call('/api/cotizaciones?page=1'); let extra = '';
    if (pags === 2) { const r2 = await call('/api/cotizaciones?page=2'); extra = `; pág.2: ${r2.d.items.length} fila(s)`; if (r2.d.items.length !== 1) return ok(false, 'pág.2 incorrecta'); }
    return ok(r1.d.items.length === p1 && r1.d.totalPages === pags, `pág.1: ${r1.d.items.length} filas; totalPages=${r1.d.totalPages}${extra}`);
  });
}

// ----- Cotización Paso 1/2/3 -----
T('TC-017', 'P2', 'Paso 1 completo y cotización creada', 'HTTP 201, Cotizada, prima 960', 'ABC123 / 45879632 / Carlos Quispe Rojas / Clásico', async () => {
  await reset(); const r = await call('/api/cotizaciones', 'POST', cot());
  return ok(r.s === 201 && r.d.estado === 'Cotizada' && r.d.prima === 960, `HTTP ${r.s}; estado ${r.d.estado}; prima ${r.d.prima}; id ${r.d.id}`);
});
const neg = (id, titulo, datos, over, exp) => T(id, 'P2', titulo, exp, datos, async () => {
  await reset(); const r = await call('/api/cotizaciones', 'POST', cot(over));
  return ok(r.s === 400, `HTTP ${r.s}; "${r.d.error}"`);
});
neg('TC-018', 'Placa de 5 caracteres', 'ABC12', { placa: 'ABC12' }, 'Rechaza placa');
neg('TC-019', 'Placa de 7 caracteres', 'ABC1234', { placa: 'ABC1234' }, 'Rechaza placa');
neg('TC-020', 'Placa con carácter especial', 'ABC-12', { placa: 'ABC-12' }, 'Rechaza placa');
neg('TC-021', 'DNI de 7 dígitos', '4587963', { dni: '4587963' }, 'Rechaza DNI');
neg('TC-022', 'DNI de 9 dígitos', '458796321', { dni: '458796321' }, 'Rechaza DNI');
neg('TC-023', 'DNI con letra', '4587963A', { dni: '4587963A' }, 'Rechaza DNI');
T('TC-024', 'P2', 'Planes y precios fijos', 'Básico 480 / Clásico 960 / Premium 1800 con beneficios', 'GET /api/catalogo', async () => {
  await reset(); const r = await call('/api/catalogo'); const p = r.d.planes;
  return ok(p.Basico.prima === 480 && p.Clasico.prima === 960 && p.Premium.prima === 1800 && p.Premium.beneficios.length === 4, `primas ${p.Basico.prima}/${p.Clasico.prima}/${p.Premium.prima}; beneficios Premium: ${p.Premium.beneficios.length}`);
});
for (const [id, q, t] of [['TC-029', null, 'Cotización al contado'], ['TC-030', '0', 'Tarjeta con 0 cuotas'], ['TC-031', '1', 'Tarjeta con 1 cuota'], ['TC-032', '10', 'Tarjeta con 10 cuotas']]) {
  T(id, 'P2', t, 'Cotización creada (HTTP 201)', q === null ? 'Contado' : `Tarjeta, cuotas=${q}`, async () => {
    await reset(); const r = await call('/api/cotizaciones', 'POST', cot(q === null ? {} : { medioPago: 'Tarjeta', cuotas: q }));
    return ok(r.s === 201 && r.d.cuotas === (q === null ? null : Number(q)), `HTTP ${r.s}; medio ${r.d.medioPago}; cuotas ${r.d.cuotas}`);
  });
}
T('TC-035', 'P2', 'IDs de cotización únicos de 6 dígitos', '20 IDs distintos de 6 dígitos', '20 cotizaciones', async () => {
  await reset(); const ids = []; for (let i = 0; i < 20; i++) ids.push((await mk({ placa: 'ID' + String(i).padStart(4, '0') })).id);
  return ok(new Set(ids).size === 20 && ids.every((x) => /^\d{6}$/.test(x)), `${new Set(ids).size} únicos; ejemplo: ${ids.slice(0, 5).join(', ')}`);
});

// ----- Regla de placa (P1) -----
T('TC-037', 'P1', 'EMITIR habilitado con placa sin póliza', 'validar-emision HTTP 200', 'Cotizada ABC123', async () => {
  await reset(); const a = await mk(); const r = await call(`/api/cotizaciones/${a.id}/validar-emision`);
  return ok(r.s === 200, `HTTP ${r.s}`);
});
T('TC-038', 'P1', 'Bloqueo por placa ya emitida', '"La placa ya ha sido emitida"; sigue Cotizada', 'Cot-A Emitida, Cot-B Cotizada, ABC123', async () => {
  await reset(); const a = await mk(), b = await mk(); await E(a.id);
  const r = await call(`/api/cotizaciones/${b.id}/validar-emision`); const g = await call(`/api/cotizaciones/${b.id}`);
  return ok(r.s === 409 && /placa ya ha sido emitida/i.test(r.d.error) && g.d.estado === 'Cotizada', `HTTP ${r.s}; "${r.d.error}"; estado B: ${g.d.estado}`);
});
T('TC-039', 'P1', 'Cotizaciones hermanas siguen Cotizadas y no emisibles', 'A y C bloqueadas tras emitir B', 'Cot-A, B, C ABC123', async () => {
  await reset(); const a = await mk(), b = await mk(), c = await mk(); const eb = await E(b.id);
  const ra = await call(`/api/cotizaciones/${a.id}/validar-emision`), rc = await E(c.id); const ga = await call(`/api/cotizaciones/${a.id}`), gc = await call(`/api/cotizaciones/${c.id}`);
  return ok(eb.s === 200 && ra.s === 409 && rc.s === 409 && ga.d.estado === 'Cotizada' && gc.d.estado === 'Cotizada', `emitir B ${eb.s}; A→${ra.s} (${ga.d.estado}); C→${rc.s} (${gc.d.estado})`);
});
T('TC-040', 'P1', 'Rechazada bloqueada si otra con la placa está Emitida', 'Bloqueo; sigue Rechazada', 'Cot-A Rechazada, Cot-B Emitida, ABC123', async () => {
  await reset(); const a = await mk({ medioPago: 'Tarjeta', cuotas: '2' }), b = await mk();
  const rj = await E(a.id, { medioPago: 'Tarjeta', cuotas: '2', tarjeta: tj(REJ) }); await E(b.id);
  const r = await call(`/api/cotizaciones/${a.id}/validar-emision`); const g = await call(`/api/cotizaciones/${a.id}`);
  return ok(rj.d.cotizacion.estado === 'Rechazada' && r.s === 409 && g.d.estado === 'Rechazada', `A tras rechazo: ${rj.d.cotizacion.estado}; validar→${r.s} "${r.d.error}"; estado final A: ${g.d.estado}`);
});

// ----- Emisión paso 1 (datos contratante) -----
T('TC-043', 'P2', 'Emisión Paso 1 completa', 'Datos aceptados (emisión HTTP 200)', '45879632 / 987654321 / Carlos / Quispe Rojas / 35', async () => {
  await reset(); const a = await mk(); const r = await E(a.id);
  return ok(r.s === 200, `HTTP ${r.s}; estado ${r.d.cotizacion && r.d.cotizacion.estado}`);
});
for (const [id, edad, acepta, nota] of [['TC-044', '17', false, ''], ['TC-045', '18', false, ' [S-02]'], ['TC-046', '19', true, ''], ['TC-047', '69', true, ''], ['TC-048', '70', false, ' [S-02]'], ['TC-049', '71', false, '']]) {
  T(id, 'P2', `Edad ${edad}${nota}`, acepta ? 'Acepta' : 'Rechaza', `edad ${edad}`, async () => {
    await reset(); const a = await mk(); const r = await E(a.id, { contratante: contr({ edad }) });
    return ok(acepta ? r.s === 200 : r.s === 400, `HTTP ${r.s}; ${r.d.error || 'emitida'}`);
  });
}
T('TC-050', 'P2', 'DNI de 7 y de 9 dígitos en emisión', 'Rechaza ambos', '4587963 y 458796321', async () => {
  await reset(); const a = await mk(); const r1 = await E(a.id, { contratante: contr({ dni: '4587963' }) }); const r2 = await E(a.id, { contratante: contr({ dni: '458796321' }) });
  return ok(r1.s === 400 && r2.s === 400, `7 díg.→${r1.s}; 9 díg.→${r2.s}`);
});
T('TC-051', 'P2', 'Cada campo obligatorio vacío', 'No emite; señala el campo', 'DNI, Número, Nombre, Apellidos, Edad vacíos uno a uno', async () => {
  await reset(); const a = await mk(); const out = [];
  for (const k of ['dni', 'numero', 'nombre', 'apellidos', 'edad']) { const r = await E(a.id, { contratante: contr({ [k]: '' }) }); out.push(`${k}→${r.s}`); }
  return ok(out.every((x) => x.endsWith('400')), out.join(', '));
});

// ----- Emisión contado -----
T('TC-053', 'P2', 'Emisión al contado → Emitida de inmediato', 'Estado Emitida; Nº de póliza visible', 'Contado', async () => {
  await reset(); const a = await mk(); const r = await E(a.id); const g = await call(`/api/cotizaciones/${a.id}`);
  return ok(r.s === 200 && g.d.estado === 'Emitida' && /^POL-\d{8}$/.test(g.d.poliza), `HTTP ${r.s}; estado ${g.d.estado}; póliza ${g.d.poliza}`);
});
T('TC-054', 'P2', 'Nº de póliza único', 'Dos pólizas distintas', 'Placas ABC123 y DEF456', async () => {
  await reset(); const a = await mk(), b = await mk({ placa: 'DEF456' }); const ra = await E(a.id), rb = await E(b.id);
  return ok(ra.d.cotizacion.poliza !== rb.d.cotizacion.poliza, `${ra.d.cotizacion.poliza} vs ${rb.d.cotizacion.poliza}`);
});
T('TC-056', 'P2', 'Cambiar de Tarjeta a Contado', 'Emitida sin cuotas', 'Cotización Tarjeta/4 cuotas → Contado', async () => {
  await reset(); const a = await mk({ medioPago: 'Tarjeta', cuotas: '4' }); const r = await E(a.id, { medioPago: 'Contado' });
  return ok(r.s === 200 && r.d.cotizacion.medioPago === 'Contado' && r.d.cotizacion.cuotas === null, `HTTP ${r.s}; medio ${r.d.cotizacion.medioPago}; cuotas ${r.d.cotizacion.cuotas}`);
});
T('TC-057', 'P2', 'Cambiar de Contado a Tarjeta', 'Pide tarjeta y procesa', 'Contado → Tarjeta 4111…1111', async () => {
  await reset(); const a = await mk(); const s = await E(a.id, { medioPago: 'Tarjeta', cuotas: '2' }); const r = await E(a.id, { medioPago: 'Tarjeta', cuotas: '2', tarjeta: tj(APR) });
  return ok(s.s === 400 && r.s === 200 && r.d.cotizacion.medioPago === 'Tarjeta', `sin tarjeta→${s.s} (${s.d.error}); con tarjeta→${r.s}`);
});

// ----- Pago con tarjeta (P1) -----
const pagar = (a, n, o = {}) => E(a.id, { medioPago: 'Tarjeta', cuotas: '3', tarjeta: tj(n, o) });
T('TC-058', 'P1', 'Tarjeta aprobada', 'Emitida; Nº de póliza visible', 'Aprobada ****1111', async () => {
  await reset(); const a = await mk({ medioPago: 'Tarjeta', cuotas: '3' }); const r = await pagar(a, APR);
  return ok(r.s === 200 && r.d.cotizacion.estado === 'Emitida' && !!r.d.cotizacion.poliza, `HTTP ${r.s}; ${r.d.cotizacion.estado}; ${r.d.cotizacion.poliza}`);
});
const mal = (id, prio, titulo, datos, over, exp) => T(id, prio, titulo, exp, datos, async () => {
  await reset(); const a = await mk({ medioPago: 'Tarjeta', cuotas: '3' }); const r = await pagar(a, over.n || APR, over.o || {}); const g = await call(`/api/cotizaciones/${a.id}`);
  return ok(r.s === 400 && g.d.estado === 'Cotizada', `HTTP ${r.s}; "${r.d.error}"; estado ${g.d.estado}`);
});
mal('TC-060', 'P1', 'Número de tarjeta de 15 dígitos', '411111111111111', { n: '411111111111111' }, 'Rechaza validación; estado sin cambio');
mal('TC-061', 'P1', 'Tarjeta vencida', 'venc. 01/24', { o: { vencimiento: '01/24' } }, 'Rechaza validación');
mal('TC-062', 'P1', 'CVV de 2 dígitos', 'CVV 12', { o: { cvv: '12' } }, 'Rechaza validación');
T('TC-063', 'P1', 'Tarjeta rechazada', 'Rechazada; póliza —; EMITIR visible', 'Rechazada ****0002', async () => {
  await reset(); const a = await mk({ medioPago: 'Tarjeta', cuotas: '3' }); const r = await pagar(a, REJ);
  return ok(r.s === 402 && r.d.cotizacion.estado === 'Rechazada' && r.d.cotizacion.poliza === null, `HTTP ${r.s}; ${r.d.cotizacion.estado}; póliza ${r.d.cotizacion.poliza}; "${r.d.error}"`);
});
T('TC-064', 'P1', 'Reintento aprobado tras rechazo', 'Emitida, mismo ID, póliza única', 'Rechazo luego aprobada', async () => {
  await reset(); const a = await mk({ medioPago: 'Tarjeta', cuotas: '3' }); await pagar(a, REJ); const r = await pagar(a, APR);
  return ok(r.s === 200 && r.d.cotizacion.estado === 'Emitida' && r.d.cotizacion.id === a.id, `HTTP ${r.s}; ${r.d.cotizacion.estado}; id ${r.d.cotizacion.id}=${a.id}`);
});
T('TC-065', 'P1', 'Rechazos consecutivos sin límite', 'Cada intento permitido; sigue Rechazada', '3 rechazos con ****0002', async () => {
  await reset(); const a = await mk({ medioPago: 'Tarjeta', cuotas: '3' }); const st = [];
  for (let i = 0; i < 3; i++) st.push((await pagar(a, REJ)).s); const g = await call(`/api/cotizaciones/${a.id}`);
  return ok(st.every((x) => x === 402) && g.d.estado === 'Rechazada', `estados HTTP ${st.join(',')}; estado final ${g.d.estado}`);
});
T('TC-066', 'P1', 'Doble envío simultáneo de pago', 'Una sola póliza; segundo envío rechazado', '2 POST paralelos tarjeta aprobada', async () => {
  await reset(); const a = await mk({ medioPago: 'Tarjeta', cuotas: '3' });
  const body = emi({ medioPago: 'Tarjeta', cuotas: '3', tarjeta: tj(APR) });
  const rs = await Promise.all([call(`/api/cotizaciones/${a.id}/emitir`, 'POST', body), call(`/api/cotizaciones/${a.id}/emitir`, 'POST', body)]);
  const list = await call('/api/cotizaciones'); const conPoliza = list.d.items.filter((x) => x.poliza).length;
  const sts = rs.map((x) => x.s).sort();
  return ok(JSON.stringify(sts) === '[200,409]' && conPoliza === 1, `HTTP ${sts.join(',')}; cotizaciones con póliza: ${conPoliza}`);
});

// ----- Seguridad transversal -----
T('TC-067', 'P2', 'ID de cotización manipulado en URL/API', '404 sin datos ni error 500', 'IDs 000001, 999999, abc, ../1 [un solo corredor: IDOR entre corredores no verificable]', async () => {
  await reset(); await mk(); const out = [];
  for (const id of ['000001', '999999', 'abc', '..%2F1']) { const r = await call(`/api/cotizaciones/${id}`); out.push(`${id}→${r.s}`); }
  const e = await call('/api/cotizaciones/000001/emitir', 'POST', emi());
  return ok(out.every((x) => /→404/.test(x)) && e.s === 404, `${out.join(', ')}; emitir 000001→${e.s}`);
});
T('TC-068', 'P2', 'Manipular precio del plan en la petición', 'La prima sigue siendo S/ 480', 'POST con prima:1 en plan Básico', async () => {
  await reset(); const r = await call('/api/cotizaciones', 'POST', { ...cot({ plan: 'Basico' }), prima: 1 });
  return ok(r.s === 201 && r.d.prima === 480, `HTTP ${r.s}; prima devuelta ${r.d.prima}`);
});

// ----- Regresión de hallazgos exploratorios -----
T('TC-071', 'P1', 'Emisión bloqueada por placa no modifica la cotización (FIND-02)', 'HTTP 409 y la cotización conserva su placa original y estado Cotizada', 'Cot AAA111 intenta emitir con placa ZZZ999 (ya emitida)', async () => {
  await reset(); const z = await mk({ placa: 'ZZZ999' }); await E(z.id); const a = await mk({ placa: 'AAA111' });
  const r = await E(a.id, { placa: 'ZZZ999' }); const g = await call(`/api/cotizaciones/${a.id}`);
  return ok(r.s === 409 && g.d.placa === 'AAA111' && g.d.estado === 'Cotizada', `HTTP ${r.s}; "${r.d.error}"; placa tras el intento: ${g.d.placa}; estado: ${g.d.estado}`);
});

T('TC-079', 'P2', 'Formatos de edad y nombre estrictos (FIND-05)', 'Edad con ceros a la izquierda/signo y nombres con caracteres de control se rechazan; Unicode válido se acepta', 'edad "0035","035","+35","3 5"; nombre con NUL, salto de línea y tabulación; nombre "Ñuñez O\'Connor 🚗"', async () => {
  await reset(); const out = []; let bien = true;
  const a = await mk({ placa: 'FMT001' });
  for (const e of ['0035', '035', '+35', '3 5']) { const r = await E(a.id, { contratante: contr({ edad: e }) }); out.push(`edad "${e}"→${r.s}`); if (r.s !== 400) bien = false; }
  for (const [k, n] of [['NUL', 'Ana\u0000Soto'], ['LF', 'Ana\nSoto'], ['TAB', 'Ana\tSoto']]) {
    const r = await call('/api/cotizaciones', 'POST', cot({ placa: 'FMT' + k.length + 'A' + k.charCodeAt(0) % 10, nombre: n })); const r2 = await E(a.id, { contratante: contr({ nombre: n }) });
    out.push(`nombre ${k}→cotizar ${r.s}, emitir ${r2.s}`); if (r.s !== 400 || r2.s !== 400) bien = false;
  }
  const u = await call('/api/cotizaciones', 'POST', cot({ placa: 'FMT009', nombre: "Ñuñez O'Connor 🚗" })); out.push(`nombre Unicode→${u.s}`); if (u.s !== 201) bien = false;
  const ok35 = await E(a.id, { contratante: contr({ edad: '35' }) }); out.push(`edad "35"→${ok35.s}`); if (ok35.s !== 200) bien = false;
  return ok(bien, out.join('; '));
});

// Arranca una segunda instancia del sistema con otras variables de entorno (puerto 3057, datos temporales)
async function conInstancia(env, fn) {
  const { spawn } = require('child_process'); const os = require('os');
  const dataFile = path.join(os.tmpdir(), 'vought-qa-' + Date.now() + '-' + Math.random().toString(36).slice(2) + '.json'); // datos aislados por ejecución
  const proc = spawn(process.execPath, [path.join(__dirname, '..', 'sistema', 'server.js')], { env: { ...process.env, PORT: '3057', DATA_FILE: dataFile, ...env }, stdio: 'ignore' });
  try {
    for (let i = 0; i < 30; i++) { try { await fetch('http://localhost:3057/login'); break; } catch (_) { await new Promise((r) => setTimeout(r, 150)); } }
    return await fn(async (p, method = 'GET', body, ck) => {
      const r = await fetch('http://localhost:3057' + p, { method, redirect: 'manual', headers: { 'Content-Type': 'application/json', ...(ck ? { Cookie: ck } : {}) }, body: body ? JSON.stringify(body) : undefined });
      let d = {}; try { d = await r.json(); } catch (_) {}
      return { s: r.status, d, retry: r.headers.get('retry-after'), cookie: (r.headers.get('set-cookie') || '').split(';')[0] };
    });
  } finally { proc.kill(); try { fs.unlinkSync(dataFile); } catch (_) { /* no se creó */ } }
}
const bad = (u) => ({ usuario: u, clave: 'incorrecta' });
T('TC-075', 'P2', 'Bloqueo temporal de login tras 5 intentos fallidos (FIND-06)', 'Intentos 1–5: 401; 6.º: 429; otros usuarios no se ven afectados', 'usuario inexistente bloqueo01, 5 claves incorrectas + 1 más; luego corredor01 válido', async () => {
  await reset(); const st = []; const u = 'bloqueo' + Date.now(); // usuario nuevo en cada corrida (el bloqueo dura 60 s)
  for (let i = 0; i < 6; i++) st.push((await call('/api/login', 'POST', bad(u), { noCookie: true })).s);
  const msg = (await call('/api/login', 'POST', bad(u), { noCookie: true })).d.error;
  const otro = await call('/api/login', 'POST', { usuario: 'corredor01', clave: 'Vought#2026' }, { noCookie: true });
  return ok(JSON.stringify(st) === '[401,401,401,401,401,429]' && otro.s === 200 && /Demasiados intentos/.test(msg), `HTTP intentos 1-6: ${st.join(',')}; mensaje: "${msg}"; login válido de otro usuario: ${otro.s}`);
});
T('TC-076', 'P1', 'El bloqueo impide incluso la clave correcta y se levanta solo (FIND-06)', 'Con 5 fallos: clave correcta → 429 + Retry-After; tras el tiempo → 200; un éxito reinicia el contador', 'Instancia aparte con LOGIN_LOCK_SECONDS=2; corredor01', async () => conInstancia({ LOGIN_LOCK_SECONDS: '2', TEST_MODE: '1' }, async (c) => {
  const good = { usuario: 'corredor01', clave: 'Vought#2026' };
  for (let i = 0; i < 4; i++) await c('/api/login', 'POST', bad('corredor01'));
  const exito = await c('/api/login', 'POST', good); // reinicia contador
  for (let i = 0; i < 4; i++) await c('/api/login', 'POST', bad('corredor01'));
  const aun = await c('/api/login', 'POST', good); // 4 fallos tras reinicio → aún permitido
  for (let i = 0; i < 5; i++) await c('/api/login', 'POST', bad('corredor01'));
  const bloq = await c('/api/login', 'POST', good); await new Promise((r) => setTimeout(r, 2400));
  const libre = await c('/api/login', 'POST', good);
  return ok(exito.s === 200 && aun.s === 200 && bloq.s === 429 && !!bloq.retry && libre.s === 200, `éxito intermedio: ${exito.s}; tras reinicio y 4 fallos: ${aun.s}; tras 5 fallos clave correcta: ${bloq.s} (Retry-After ${bloq.retry}s); pasado el bloqueo: ${libre.s}`);
}));
T('TC-077', 'P1', 'El endpoint de reinicio no existe fuera de TEST_MODE (FIND-07)', 'POST /api/test/reset → 404 sin TEST_MODE; los datos no se borran', 'Instancia aparte sin TEST_MODE', async () => conInstancia({ TEST_MODE: '' }, async (c) => {
  const l = await c('/api/login', 'POST', { usuario: 'corredor01', clave: 'Vought#2026' }); const ck = l.cookie;
  const k = await c('/api/cotizaciones', 'POST', cot(), ck); const r = await c('/api/test/reset', 'POST', undefined, ck); const lista = await c('/api/cotizaciones', 'GET', undefined, ck);
  return ok(l.s === 200 && k.s === 201 && r.s === 404 && lista.d.total === 1, `login ${l.s}; cotización creada ${k.s}; POST /api/test/reset → ${r.s}; cotizaciones tras el intento: ${lista.d.total}`);
}));

(async () => {
  const only = process.argv[3] ? process.argv[3].split(',') : null;
  const out = [];
  await login();
  for (const c of CASES) {
    if (only && !only.includes(c.id)) continue;
    LOG = []; const t0 = Date.now(); let res;
    try { res = await c.fn(); } catch (e) { res = { pass: false, txt: 'Excepción del ejecutor: ' + e.message }; }
    out.push({ id: c.id, prioridad: c.prio, titulo: c.titulo, esperado: c.esperado, datos: c.datos, estado: res.pass ? 'PASSED' : 'FAILED', obtenido: res.txt, ms: Date.now() - t0, http: LOG.slice(-14), via: 'API' });
    console.log((res.pass ? 'PASSED ' : 'FAILED ') + c.id + '  ' + res.txt);
  }
  await reset();
  fs.writeFileSync(path.join(__dirname, 'api-results.json'), JSON.stringify(out, null, 2));
  console.log(`\n${out.filter((x) => x.estado === 'PASSED').length}/${out.length} PASSED`);
})();
