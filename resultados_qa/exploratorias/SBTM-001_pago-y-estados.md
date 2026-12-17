# SBTM-001 — Charter 01: Pago con tarjeta y transiciones de estado

- **Tester:** Claude (ejecución asistida) · **Fecha:** 2026-12-09 · **Entorno:** sistema de pruebas local http://localhost:3055 (Chrome integrado + HTTP)
- **Charter:** Explorar el pago con tarjeta y las transiciones Cotizada→Emitida/Rechazada con la persona *"Corredor impaciente con red inestable"* para descubrir pólizas duplicadas, estados inconsistentes o cobros sin póliza.
- **Time-box / TBS:** el diseño era de 40 min; esta sesión fue **automatizada y asistida**, no se cronometró en minutos humanos ni se midió TBS. Cobertura: 6 hipótesis + 2 escenarios de red.
- **Evidencia:** `pruebas/exploratorias-api.js`, `pruebas/exploratorias-api-results.json` y los resultados del navegador transcritos abajo.

## Hipótesis ejecutadas
| ID | Experimento | Resultado |
|---|---|---|
| HYP-01 | En el Paso 2 de emisión se cierra la sesión (equivale a borrar cookies) y se pulsa Emitir | **No falla.** Redirige a `/login`; la cotización sigue Cotizada y sin póliza. |
| HYP-02 | Pagar con tarjeta y buscar el número en pantalla, Bandeja, respuestas JSON y almacenamiento | **No falla** (ver TC-059). *No se inspeccionó la pestaña Network de DevTools:* el POST necesariamente lleva el número hacia el servidor. |
| HYP-05 | Cotizar con 6 cuotas, emitir cambiando a Contado y enviando `cuotas=6` | **No falla.** Medio Contado, cuotas `null`. |
| HYP-06 | 6 rechazos seguidos con la misma cotización | **No falla.** ID único, póliza `null` en todos. |
| HYP-11 | Atrás/Adelante tras emitir y reenvío por API | **No falla** (ver TC-041): "ya fue emitida" + HTTP 409. |
| HYP-15 | Dos sesiones emiten a la vez la misma cotización con tarjeta aprobada | **No falla.** HTTP 200 y 409; 1 sola póliza. |
| Red-a | La petición de emisión **no llega** al servidor (`Failed to fetch`) | **FALLA** → FIND-01 |
| Red-b | La petición **llega** al servidor pero se pierde la respuesta | **FALLA** → FIND-01 |

## Hallazgos
| ID | Tipo | Severidad | Descripción | Pasos de reproducción | Evidencia |
|---|---|---|---|---|---|
| **FIND-01** | Bug | **Alta** | Si falla la red durante *Emitir* (también en *Ingresar* y *Finalizar cotización*) el botón queda **deshabilitado para siempre y no aparece ningún mensaje**; la excepción queda sin manejar. En Red-b la **póliza sí se emitió** (`POL-20740257`, estado Emitida) pero el corredor nunca ve el número; al recargar y reintentar solo vería "ya fue emitida". Viola RNF-04 y deja al corredor sin saber si cobró. | 1. Abrir `/emitir/<id>` y completar el Paso 1. 2. Cortar la red (o hacer que `fetch` rechace) antes de pulsar Emitir. 3. Pulsar Emitir. 4. Observar que el botón queda gris y `#m` vacío. Variante: dejar pasar la petición y perder la respuesta → la cotización queda Emitida en el servidor. | `emitir.html` y `static/app.js` (`api()` no captura errores de red; el botón se deshabilita antes del `await`). Resultados: `E1a.unhandled = TypeError: Failed to fetch`, `E1b.estadoEnServidor = Emitida`, `mensajeEnPantalla = ""` |

## Preguntas / riesgos abiertos
- Si la respuesta se pierde después de emitir, ¿cómo recupera el corredor el Nº de póliza? (hoy solo desde la Bandeja).
- ¿Debe haber una clave de idempotencia por emisión? El servidor ya rechaza la segunda emisión (409), pero el mensaje no muestra la póliza ya emitida.

## Próximos charters sugeridos
- Repetir con pérdida de red real (modo offline del navegador) en lugar de simulada.

---
**Actualización posterior a la corrección:** FIND-01 corregido y reverificado con TC-073 y TC-074 (`resultados_qa/evidencias/`).
**Estado final de la sesión:** todos los hallazgos de este charter están corregidos; la corrida completa (81 casos) pasó.
