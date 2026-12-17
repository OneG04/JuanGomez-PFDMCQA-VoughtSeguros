# TC-016 — Nueva cotización desde Dashboard y Bandeja

- **Prioridad RBT:** P4
- **Estado:** PASSED
- **Ejecución:** UI (Chrome, navegador integrado) · 2197 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** —
- **Resultado esperado:** Ambos llevan al Paso 1 vacío
- **Resultado obtenido:** Bandeja (href /cotizar) → /cotizar, formulario vacío: true; Dashboard (href /cotizar) → /cotizar, formulario vacío: true

Evidencia: `dom_snapshot.json` (valores leídos del DOM en Chrome, navegador integrado).
