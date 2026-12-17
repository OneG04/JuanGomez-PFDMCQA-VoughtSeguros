'use strict';
// Utilitarios compartidos del portal. No se guarda ningún dato de tarjeta en el navegador (RNF-02).
async function api(path, opts = {}) {
  let r;
  try {
    r = await fetch(path, { method: opts.method || 'GET', headers: { 'Content-Type': 'application/json' }, body: opts.body ? JSON.stringify(opts.body) : undefined });
  } catch (_) {
    // FIND-01: un corte de red no debe dejar la pantalla bloqueada ni sin mensaje (RNF-04)
    return { status: 0, ok: false, data: { error: 'No pudimos conectar con el servidor. Revise su conexión e intente nuevamente.' } };
  }
  let data = {};
  try { data = await r.json(); } catch (_) { /* sin cuerpo */ }
  if (r.status === 401 && !path.startsWith('/api/login')) { location.href = '/login'; }
  return { status: r.status, ok: r.ok, data };
}
const $ = (s, root = document) => root.querySelector(s);
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function msg(el, texto, tipo = 'error') { el.className = 'msg ' + tipo; el.textContent = texto; }
function limpiar(el) { el.className = 'msg'; el.textContent = ''; }

function encabezado() {
  document.body.insertAdjacentHTML('afterbegin',
    `<header><div class="marca">VOUGHT <span>SEGUROS</span> · Portal Corredor</div>
     <nav><a href="/dashboard">Inicio</a><a href="/ventas">Venta vehicular</a><button id="btn-logout" type="button">Cerrar sesión</button></nav></header>`);
  $('#btn-logout').addEventListener('click', async () => {
    await api('/api/logout', { method: 'POST' });
    location.replace('/login'); // replace: Atrás no vuelve a pantallas internas
  });
}
// Si la página se restaura desde la caché al pulsar Atrás, revalida la sesión (RF-21)
window.addEventListener('pageshow', (e) => { if (e.persisted && document.getElementById('btn-logout')) location.reload(); });
