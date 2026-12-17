# TC-070 — Funcionamiento en Chrome

- **Prioridad RBT:** P3
- **Estado:** PASSED
- **Ejecución:** UI (Chrome, navegador integrado) · 905 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** Cotización → emisión contado
- **Resultado esperado:** Flujo completo sin errores
- **Resultado obtenido:** flujo completo en Chrome 156.0.8078.129 (navegador integrado, Chromium); póliza POL-89994872. Limitación: no se verificó que sea la última versión pública de Chrome

Evidencia: `dom_snapshot.json` (valores leídos del DOM en Chrome, navegador integrado).
