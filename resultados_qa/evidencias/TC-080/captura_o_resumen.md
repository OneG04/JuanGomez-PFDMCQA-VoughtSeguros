# TC-080 — Enter avanza los pasos (regresión FIND-04)

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** UI (Chrome, navegador integrado) · 745 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** Cotización Paso 1→2→3 y emisión Paso 1→2 con Enter
- **Resultado esperado:** Enter en un campo ejecuta la acción principal del paso
- **Resultado obtenido:** Enter avanza: Paso 1→2 de cotización: true; Paso 2→3: true; Paso 1→2 de emisión: true

Evidencia: `dom_snapshot.json` (valores leídos del DOM en Chrome, navegador integrado).
