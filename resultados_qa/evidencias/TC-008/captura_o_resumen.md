# TC-008 — Opciones del Dashboard navegan

- **Prioridad RBT:** P4
- **Estado:** PASSED
- **Ejecución:** UI (Chrome, navegador integrado) · 2932 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** Venta vehicular / Nueva cotización
- **Resultado esperado:** Bandeja y Paso 1 respectivamente
- **Resultado obtenido:** Venta vehicular: visible=true, va a /ventas; Nueva cotización: visible=true, va a /cotizar

Evidencia: `dom_snapshot.json` (valores leídos del DOM en Chrome, navegador integrado).
