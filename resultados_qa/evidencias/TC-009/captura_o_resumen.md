# TC-009 — Cerrar sesión y probar Atrás

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** UI (Chrome, navegador integrado) · 3963 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** Bandeja → Inicio → Cerrar sesión → Atrás
- **Resultado esperado:** Login; Atrás no muestra pantallas internas
- **Resultado obtenido:** tras Cerrar sesión: /login; tras Atrás: /login; encabezado interno visible: false; GET /api/cotizaciones HTTP 401

Evidencia: `dom_snapshot.json` (valores leídos del DOM en Chrome, navegador integrado).
