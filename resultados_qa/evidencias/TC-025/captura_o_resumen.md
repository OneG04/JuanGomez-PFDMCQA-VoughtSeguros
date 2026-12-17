# TC-025 — Avanzar sin plan

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** UI (Chrome, navegador integrado) · 0 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** UI1234 / 45879632 / Ana Prueba, sin plan
- **Resultado esperado:** No avanza; pide elegir plan
- **Resultado obtenido:** mensaje: "Seleccione un plan"; sigue en Paso 1: true

Evidencia: `dom_snapshot.json` (valores leídos del DOM en Chrome, navegador integrado).
