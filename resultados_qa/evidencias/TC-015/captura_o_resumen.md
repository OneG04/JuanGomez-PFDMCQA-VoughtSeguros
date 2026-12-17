# TC-015 — EMITIR según estado

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** UI (Chrome, navegador integrado) · 0 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** 1 cotización por estado
- **Resultado esperado:** Visible en Cotizada y Rechazada; oculto en Emitida
- **Resultado obtenido:** EMITIR visible → Cotizada: true; Rechazada: true; Emitida: false

Evidencia: `dom_snapshot.json` (valores leídos del DOM en Chrome, navegador integrado).
