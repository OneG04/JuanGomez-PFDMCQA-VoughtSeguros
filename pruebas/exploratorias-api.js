'use strict';
// Experimentos de las sesiones exploratorias (hipótesis HYP-xx de la Fase 4) que se pueden ejercer por HTTP
const B = process.argv[2] || 'http://localhost:3055';
const OUT = {};
function client() {
  let cookie = '';
  return async (p, method = 'GET', body, raw) => {
    const r = await fetch(B + p, { method, redirect: 'manual', headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) }, body: raw !== undefined ? raw : (body ? JSON.stringify(body) : undefined) });
    const sc = r.headers.get('set-cookie'); if (sc && sc.startsWith('sid=') && !sc.includes('Max-Age=0')) cookie = sc.split(';')[0];
    const t = await r.text(); let d; try { d = JSON.parse(t); } catch (_) { d = t.slice(0, 120); }
    return { s: r.status, d };
  };
}
const C1 = client();
const cot = (o = {}) => ({ placa: 'ABC123', dni: '45879632', nombre: 'Carlos Quispe Rojas', plan: 'Clasico', marca: 'Toyota', modelo: 'Yaris', uso: 'Particular', pasajeros: '4', medioPago: 'Contado', ...o });
const contr = (o = {}) => ({ dni: '45879632', numero: '987654321', nombre: 'Carlos', apellidos: 'Quispe Rojas', edad: '35', ...o });
const emi = (o = {}) => ({ medioPago: 'Contado', contratante: contr(), ...o });
const reset = async () => { await C1('/api/login', 'POST', { usuario: 'corredor01', clave: 'Vought#2026' }); await C1('/api/test/reset', 'POST'); };
const mk = async (o) => (await C1('/api/cotizaciones', 'POST', cot(o))).d;
const log = (k, v) => { OUT[k] = v; console.log(k.padEnd(34), typeof v === 'string' ? v : JSON.stringify(v)); };

(async () => {
  // HYP-03 variante: emitir con placa de otra cotización ya emitida → ¿se modifica la cotización bloqueada?
  await reset(); const emitida = await mk({ placa: 'ZZZ999' }); await C1(`/api/cotizaciones/${emitida.id}/emitir`, 'POST', emi());
  const a = await mk({ placa: 'AAA111' });
  const r = await C1(`/api/cotizaciones/${a.id}/emitir`, 'POST', emi({ placa: 'ZZZ999' }));
  const despues = (await C1(`/api/cotizaciones/${a.id}`)).d;
  log('HYP03 emitir bloqueada con placa ajena', { http: r.s, msg: r.d.error, placaAntes: 'AAA111', placaDespues: despues.placa, estado: despues.estado });

  // HYP-07 edad con formatos raros
  await reset(); const e = await mk(); const res = {};
  for (const v of ['35.5', '-1', 'abc', '0035', ' 35 ', '+35', '3e1', '', '１９', 35, 35.0, null, true, [35]]) {
    const x = await mk({ placa: 'E' + String(Object.keys(res).length).padStart(5, '0') });
    const q = await C1(`/api/cotizaciones/${x.id}/emitir`, 'POST', emi({ contratante: contr({ edad: v }) }));
    res[JSON.stringify(v)] = q.s + (q.s === 200 ? ' (emitida, edad guardada=' + q.d.cotizacion.datosContratante.edad + ')' : '');
  }
  log('HYP07 edad', res);

  // HYP-08 placas raras
  await reset(); const em0 = await mk({ placa: 'ABC123' }); await C1(`/api/cotizaciones/${em0.id}/emitir`, 'POST', emi());
  const pl = {};
  for (const p of ['abc123', ' ABC123 ', 'ABC 123', 'ABC12 ', 'ÁBC123', 'ＡＢＣ123', 'ABC123\n', 'ABCI23', 'ABC0O3']) {
    const x = await C1('/api/cotizaciones', 'POST', cot({ placa: p }));
    if (x.s !== 201) { pl[JSON.stringify(p)] = 'rechazada al cotizar ' + x.s; continue; }
    const v = await C1(`/api/cotizaciones/${x.d.id}/validar-emision`); pl[JSON.stringify(p)] = `cotiza ok (placa guardada "${x.d.placa}"), validar-emision ${v.s}`;
  }
  log('HYP08 placas', pl);

  // HYP-09 Unicode y longitudes
  await reset(); const u = {};
  for (const [k, v] of [['unicode', 'Ñuñez O\'Connor 🚗'], ['80car', 'A'.repeat(80)], ['81car', 'A'.repeat(81)], ['200car', 'B'.repeat(200)], ['solo espacios', '    '], ['nul', 'Ana\u0000Soto']]) {
    const x = await C1('/api/cotizaciones', 'POST', cot({ placa: 'U' + String(Object.keys(u).length).padStart(5, '0'), nombre: v })); u[k] = x.s + (x.s === 201 ? ' contratante guardado="' + x.d.contratante.slice(0, 20) + '…" (' + x.d.contratante.length + ' car.)' : ' ' + x.d.error);
  }
  log('HYP09 nombre', u);

  // HYP-13 orden en el mismo segundo
  await reset(); const ids = await Promise.all([1, 2, 3, 4, 5].map((i) => mk({ placa: 'T0000' + i })));
  const lst = (await C1('/api/cotizaciones')).d.items.map((x) => x.placa);
  log('HYP13 orden (creadas en paralelo)', lst.join(','));
  await reset(); const seq = []; for (let i = 1; i <= 5; i++) seq.push((await mk({ placa: 'S0000' + i })).placa);
  log('HYP13 orden (secuencial)', (await C1('/api/cotizaciones')).d.items.map((x) => x.placa).join(',') + '  creadas: ' + seq.join(','));

  // HYP-15 dos sesiones emitiendo la misma cotización en paralelo
  await reset(); const t = await mk({ medioPago: 'Tarjeta', cuotas: '3' });
  const C2 = client(); await C2('/api/login', 'POST', { usuario: 'corredor01', clave: 'Vought#2026' });
  const body = emi({ medioPago: 'Tarjeta', cuotas: '3', tarjeta: { numero: '4111111111111111', titular: 'X', vencimiento: '12/30', cvv: '123' } });
  const [p1, p2] = await Promise.all([C1(`/api/cotizaciones/${t.id}/emitir`, 'POST', body), C2(`/api/cotizaciones/${t.id}/emitir`, 'POST', body)]);
  log('HYP15 2 sesiones paralelas', { s1: p1.s, s2: p2.s, conPoliza: (await C1('/api/cotizaciones')).d.items.filter((x) => x.poliza).length });

  // HYP-06 rechazos repetidos: ID y póliza estables
  await reset(); const rj = await mk({ medioPago: 'Tarjeta', cuotas: '3' }); const idsR = new Set(), pols = new Set();
  for (let i = 0; i < 6; i++) { const q = await C1(`/api/cotizaciones/${rj.id}/emitir`, 'POST', emi({ medioPago: 'Tarjeta', cuotas: '3', tarjeta: { numero: '4000000000000002', titular: 'X', vencimiento: '12/30', cvv: '123' } })); idsR.add(q.d.cotizacion.id); pols.add(q.d.cotizacion.poliza); }
  log('HYP06 6 rechazos', { idsDistintos: idsR.size, polizas: [...pols] });

  // HYP-05 Tarjeta→Contado conserva cuotas
  await reset(); const c5 = await mk({ medioPago: 'Tarjeta', cuotas: '6' }); const q5 = await C1(`/api/cotizaciones/${c5.id}/emitir`, 'POST', emi({ medioPago: 'Contado', cuotas: '6' }));
  log('HYP05 Tarjeta→Contado (cuotas=6 enviado)', { http: q5.s, medio: q5.d.cotizacion.medioPago, cuotas: q5.d.cotizacion.cuotas });

  // Charter 03: robustez del servidor y seguridad
  const x = {};
  x.jsonInvalido = (await C1('/api/cotizaciones', 'POST', undefined, '{malo')).s;
  x.cuerpoNulo = (await C1('/api/cotizaciones', 'POST', undefined, 'null')).s;
  x.arrayComoCuerpo = (await C1('/api/cotizaciones', 'POST', undefined, '[]')).s;
  x.camposTipoRaro = (await C1('/api/cotizaciones', 'POST', cot({ placa: { a: 1 }, dni: [1], nombre: 5 }))).s;
  x.pagina0 = (await C1('/api/cotizaciones?page=0')).s + ' items=' + (await C1('/api/cotizaciones?page=0')).d.items.length;
  x.paginaNegativa = (await C1('/api/cotizaciones?page=-3')).d.page;
  x.paginaTexto = (await C1('/api/cotizaciones?page=abc')).d.page;
  x.pagina999 = JSON.stringify({ page: (await C1('/api/cotizaciones?page=999')).d.page, items: (await C1('/api/cotizaciones?page=999')).d.items.length });
  x.staticTraversal = [(await C1('/static/..%5Cserver.js')).s, (await C1('/static/%2e%2e/server.js')).s, (await C1('/static/../server.js')).s];
  x.metodoRaro = (await C1('/api/cotizaciones', 'DELETE')).s;
  x.resetSinPermisoExtra = 'POST /api/test/reset con cualquier sesión borra todas las cotizaciones';
  x.emitirIdMalformado = (await C1('/api/cotizaciones/1%27%20OR%201=1/emitir', 'POST', emi())).s;
  log('CH03 robustez', x);
  // fuerza bruta de login
  const C3 = client(); let ultimo; const t0 = Date.now();
  for (let i = 0; i < 60; i++) ultimo = await C3('/api/login', 'POST', { usuario: 'corredor01', clave: 'mala' + i });
  const ok = await C3('/api/login', 'POST', { usuario: 'corredor01', clave: 'Vought#2026' });
  log('CH03 60 logins fallidos seguidos', { ultimoHTTP: ultimo.s, loginValidoLuegoDeLosIntentos: ok.s, ms: Date.now() - t0 });

  await reset();
  require('fs').writeFileSync(__dirname + '/exploratorias-api-results.json', JSON.stringify(OUT, null, 2));
})();
