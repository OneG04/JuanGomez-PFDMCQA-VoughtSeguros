# TC-055 — Herencia de tarjeta en emisión

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** UI (Chrome, navegador integrado) · 1251 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** Cotización Tarjeta, 2 cuotas
- **Resultado esperado:** Tarjeta preseleccionada con sus cuotas
- **Resultado obtenido:** medio heredado: Tarjeta; cuotas: 2; formulario de tarjeta visible: true

Evidencia: `dom_snapshot.json` (valores leídos del DOM en Chrome, navegador integrado).
