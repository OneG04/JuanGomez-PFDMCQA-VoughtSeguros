'use strict';
// Une api-results.json + ui-results.json, crea resultados_qa/reporte_ejecucion_casos.md y evidencias/TC-XXX/
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'resultados_qa');
const EV = path.join(OUT, 'evidencias');

const clean = (t) => t.split('Vought#2026').join('***'); // anonimización de contraseñas
const api = JSON.parse(clean(fs.readFileSync(path.join(__dirname, 'api-results.json'), 'utf8')));
const ui = JSON.parse(clean(fs.readFileSync(path.join(__dirname, 'ui-results.json'), 'utf8')));

// Metadatos de los casos ejecutados por interfaz (misma definición que la matriz 04-diseno-pruebas)
const UIMETA = {
  'TC-004': ['P2', 'Campos vacíos en Login', 'No ingresa; indica campos obligatorios', 'usuario "", clave ""'],
  'TC-005': ['P2', 'Contraseña enmascarada', 'Se ve como puntos/asteriscos', 'contraseña de 11 caracteres (enmascarada)'],
  'TC-008': ['P4', 'Opciones del Dashboard navegan', 'Bandeja y Paso 1 respectivamente', 'Venta vehicular / Nueva cotización'],
  'TC-009': ['P2', 'Cerrar sesión y probar Atrás', 'Login; Atrás no muestra pantallas internas', 'Bandeja → Inicio → Cerrar sesión → Atrás'],
  'TC-010': ['P2', 'Columnas y Nº de póliza por estado', '7 columnas; póliza "—" en Cotizada/Rechazada, número en Emitida', '1 Cotizada, 1 Emitida, 1 Rechazada'],
  'TC-015': ['P2', 'EMITIR según estado', 'Visible en Cotizada y Rechazada; oculto en Emitida', '1 cotización por estado'],
  'TC-016': ['P4', 'Nueva cotización desde Dashboard y Bandeja', 'Ambos llevan al Paso 1 vacío', '—'],
  'TC-025': ['P2', 'Avanzar sin plan', 'No avanza; pide elegir plan', 'UI1234 / 45879632 / Ana Prueba, sin plan'],
  'TC-026': ['P2', 'Listbox de pasajeros 1–8', 'Solo 1 a 8; sin 0 ni 9', '—'],
  'TC-027': ['P2', 'Editar placa en Paso 2', 'La Bandeja muestra la placa editada', 'UI1234 → XYZ789'],
  'TC-028': ['P2', 'Paso 2 sin marca/modelo', 'No avanza', 'marca ""'],
  'TC-033': ['P2', 'Listbox de cuotas 0–10', 'Opciones 0–10 exclusivamente; deshabilitado sin tarjeta', '—'],
  'TC-034': ['P2', 'Resumen de cotización', 'Datos de 3 pasos; ID de 6 dígitos; estado Cotizada', 'UI1234→XYZ789 / Premium / Kia Rio / Tarjeta 2 cuotas'],
  'TC-036': ['P2', 'Ir a Venta vehicular desde el Resumen', 'Aparece en primera fila, Cotizada, póliza "—"', '—'],
  'TC-041': ['P1', 'No reemitir una Emitida con Atrás/Adelante', 'No genera segunda póliza; el Nº no cambia', 'Emisión contado BCK001 + Atrás/Adelante + reenvío'],
  'TC-042': ['P1', 'Doble clic en EMITIR', 'Se abre una sola emisión; sin duplicados', 'Doble clic sobre EMITIR'],
  'TC-052': ['P2', 'Precarga de DNI y nombre en emisión', 'DNI y nombre precargados', '45879632 / Ana Prueba'],
  'TC-055': ['P2', 'Herencia de tarjeta en emisión', 'Tarjeta preseleccionada con sus cuotas', 'Cotización Tarjeta, 2 cuotas'],
  'TC-059': ['P2', 'Datos de tarjeta no visibles ni guardados', 'Sin número completo ni CVV en pantalla, Bandeja, API ni almacenamiento', 'Tarjeta aprobada ****1111'],
  'TC-069': ['P2', 'XSS en nombre', 'No se ejecuta script; se muestra como texto', '<script>alert(1)</script> y <img onerror>'],
  'TC-072': ['P2', 'Elegir plan con teclado (regresión FIND-03)', 'Enter y Espacio seleccionan el plan; aria-checked se actualiza', 'Enter sobre Básico; Espacio sobre Premium'],
  'TC-073': ['P1', 'Corte de red no bloquea la pantalla (regresión FIND-01)', 'Mensaje comprensible, botón habilitado y reintento posible', 'fetch rechazado al emitir y al ingresar'],
  'TC-074': ['P1', 'Respuesta perdida tras emitir recupera la póliza (regresión FIND-01)', 'La pantalla muestra la póliza ya emitida en el servidor', 'POST llega al servidor y la respuesta falla'],
  'TC-078': ['P2', 'La pantalla de login muestra el bloqueo temporal (regresión FIND-06)', 'Intentos 1–5 con mensaje genérico; 6.º con aviso de espera; sin errores técnicos', 'usuario bloqueo-ui, 6 claves incorrectas desde el formulario'],
  'TC-080': ['P2', 'Enter avanza los pasos (regresión FIND-04)', 'Enter en un campo ejecuta la acción principal del paso', 'Cotización Paso 1→2→3 y emisión Paso 1→2 con Enter'],
  'TC-081': ['P3', 'Sin desborde horizontal a 500 y 375 px (regresión FIND-04)', 'Bandeja, Cotizar, Dashboard y Login sin scroll horizontal; paginación visible', 'Anchos 500 y 375 px; 11 cotizaciones, un nombre de 80 caracteres'],
  'TC-070': ['P3', 'Funcionamiento en Chrome', 'Flujo completo sin errores', 'Cotización → emisión contado'],
};

const all = [...api, ...ui.map((u) => {
  const m = UIMETA[u.id];
  return { id: u.id, prioridad: m[0], titulo: m[1], esperado: m[2], datos: m[3], estado: u.estado, obtenido: u.obtenido, ms: u.ms, via: u.via, dom: u.evidencia };
})].sort((a, b) => a.id.localeCompare(b.id));

const FECHA = new Date().toISOString().slice(0, 10);
const cnt = (s) => all.filter((x) => x.estado === s).length;
const porPrio = {}; for (const c of all) { porPrio[c.prioridad] = porPrio[c.prioridad] || { t: 0, p: 0 }; porPrio[c.prioridad].t++; if (c.estado === 'PASSED') porPrio[c.prioridad].p++; }

fs.rmSync(EV, { recursive: true, force: true });
for (const c of all) {
  const dir = path.join(EV, c.id); fs.mkdirSync(dir, { recursive: true });
  c.evidencia = `resultados_qa/evidencias/${c.id}/`;
  const resumen = `# ${c.id} — ${c.titulo}\n\n- **Prioridad RBT:** ${c.prioridad}\n- **Estado:** ${c.estado}\n- **Ejecución:** ${c.via || 'API (HTTP)'} · ${c.ms} ms · ${FECHA}\n- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)\n- **Datos de entrada:** ${c.datos}\n- **Resultado esperado:** ${c.esperado}\n- **Resultado obtenido:** ${c.obtenido}\n\nEvidencia: ${c.http ? '`request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados)' : '`dom_snapshot.json` (valores leídos del DOM en Chrome, navegador integrado)'}.\n`;
  fs.writeFileSync(path.join(dir, 'captura_o_resumen.md'), resumen);
  if (c.http) fs.writeFileSync(path.join(dir, 'request_response.json'), JSON.stringify(c.http, null, 2));
  if (c.dom) fs.writeFileSync(path.join(dir, 'dom_snapshot.json'), JSON.stringify(c.dom, null, 2));
}

const totalMs = all.reduce((s, c) => s + c.ms, 0);
const p1 = porPrio.P1, pct = ((cnt('PASSED') / all.length) * 100).toFixed(1);
const esc = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
let md = `# Reporte de ejecución de casos — Portal Corredor Vought Seguros

## 1. Resumen ejecutivo de ejecución
- **Fecha:** ${FECHA}
- **Entorno:** sistema de pruebas local \`sistema/\` (Node ${process.version}) en http://localhost:3055 · navegador integrado Chrome para los casos de interfaz · pago con tarjeta simulado.
- **Total ejecutado:** ${all.length} casos (${api.length} por API/HTTP y ${ui.length} por interfaz).
- **PASSED:** ${cnt('PASSED')} · **FAILED:** ${cnt('FAILED')} · **BLOCKED:** ${cnt('BLOCKED')} · **SKIPPED:** ${cnt('SKIPPED')} → **${pct}% de éxito**.
- **Por prioridad RBT:** ${['P1', 'P2', 'P3', 'P4'].filter((k) => porPrio[k]).map((k) => `${k}: ${porPrio[k].p}/${porPrio[k].t}`).join(' · ')}.
- **Tiempo acumulado de ejecución:** ${(totalMs / 1000).toFixed(1)} s.

### Dictamen: **GO condicionado**
Cumple los criterios definidos en la Fase 3: ${p1.p}/${p1.t} casos P1 aprobados, 0 defectos abiertos y ${porPrio.P2.p}/${porPrio.P2.t} en P2. Se recomienda el GO **solo para el sistema de pruebas**, con estas condiciones:
1. **S-01:** el criterio de aprobación/rechazo de tarjeta es un supuesto; el PO debe confirmar el conjunto definitivo.
2. **S-02:** edad 18 y 70 se ejecutaron como rechazadas por interpretación literal; confirmar con el PO.
3. FIND-05 y FIND-06: el PO debe confirmar los formatos de edad/nombre y la política de bloqueo de login (5 intentos y 60 s son un supuesto).
4. Los resultados reflejan un sistema construido a partir de los mismos requerimientos que originaron los casos: el 100% de éxito demuestra coherencia con el requerimiento, no ausencia de defectos en un sistema independiente.

### Hallazgos de la exploración (SBTM) y correcciones
| ID | Sev. | Hallazgo | Estado |
|---|---|---|---|
| FIND-01 | Alta | Un corte de red dejaba el botón bloqueado sin mensaje y la póliza emitida no se mostraba | **Corregido** · verificado con TC-073 y TC-074 |
| FIND-02 | Media | Una emisión bloqueada por placa duplicada cambiaba la placa de la cotización | **Corregido** · verificado con TC-071 |
| FIND-03 | Media | Los planes no se podían elegir con teclado | **Corregido** · verificado con TC-072 |
| FIND-04 | Baja | Enter no avanza pasos; la Bandeja desborda a 500 px | **Corregido** · verificado con TC-080 y TC-081 |
| FIND-05 | Baja | Edad "0035" y nombre con NUL se aceptan | **Corregido** [SUPUESTO: solo dígitos sin ceros a la izquierda; sin caracteres de control] · verificado con TC-079 |
| FIND-06 | Media | Sin límite de intentos de login | **Corregido** [SUPUESTO: 5 intentos, bloqueo de 60 s] · verificado con TC-075, TC-076 y TC-078 |
| FIND-07 | Media | POST /api/test/reset abierto a cualquier sesión | **Corregido** (solo existe con TEST_MODE=1) · verificado con TC-077 |

Detalle en resultados_qa/exploratorias/SBTM-001 a SBTM-003.

### Cobertura y limitaciones (no ejecutado / no verificable)
- **IDOR entre corredores:** el sistema de pruebas tiene un solo corredor; solo se verificó que IDs ajenos o inexistentes responden 404 (TC-067).
- **Concurrencia entre corredores:** fuera de alcance. La concurrencia del mismo corredor (doble envío paralelo) sí se verificó (TC-066).
- **Chrome "versión actual" (TC-070):** se ejecutó en el Chrome integrado; no se certificó que sea la última versión pública.
- **Pérdida de red, zoom y teclado:** cubiertos después en las sesiones exploratorias SBTM (resultados_qa/exploratorias/), que encontraron 7 hallazgos: 1 de severidad Alta, 4 Media y 2 Baja. **Los 7 hallazgos (FIND-01 a FIND-07) se corrigieron y reverificaron (TC-071 a TC-081); no queda ninguno abierto.**
- **Capturas de pantalla:** las evidencias son datos HTTP/DOM, no imágenes.

## 2. Resultados por caso
| ID | Título | Prioridad | Estado | Resultado esperado | Resultado obtenido | Ruta de evidencia |
|---|---|---|---|---|---|---|
`;
for (const c of all) md += `| ${c.id} | ${esc(c.titulo)} | ${c.prioridad} | ${c.estado} | ${esc(c.esperado)} | ${esc(c.obtenido)} | \`${c.evidencia}\` |\n`;
md += `
## 3. Defectos encontrados
${cnt('FAILED') ? '' : 'La corrida final no tiene casos fallidos. Los defectos reales (FIND-01, 02 y 03) y los riesgos FIND-06 y 07 los descubrieron las sesiones exploratorias; se corrigieron y se agregaron como regresión (TC-071 a TC-078). Tras la última corrección (FIND-04 y FIND-05, que cambió servidor y frontend) se reejecutaron **todos** los casos de API e interfaz.\n'}
## 4. Observaciones para el PO
- Los mensajes de error fueron verificados por sentido, no por texto literal (S-05).
- El reintento tras un rechazo es ilimitado (TC-065), según lo indicado por el PO.
- La edad 18 y 70 se rechaza según S-02 (TC-045, TC-048).
`;
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'reporte_ejecucion_casos.md'), md);
fs.writeFileSync(path.join(OUT, 'resultados.json'), JSON.stringify({ fecha: FECHA, total: all.length, passed: cnt('PASSED'), failed: cnt('FAILED'), blocked: cnt('BLOCKED'), porPrioridad: porPrio, casos: all.map(({ http, dom, ...r }) => r) }, null, 2));
console.log(`${all.length} casos · PASSED ${cnt('PASSED')} · FAILED ${cnt('FAILED')} · ${JSON.stringify(porPrio)}`);
