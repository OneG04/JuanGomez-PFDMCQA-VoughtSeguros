# TC-081 — Sin desborde horizontal a 500 y 375 px (regresión FIND-04)

- **Prioridad RBT:** P3
- **Estado:** PASSED
- **Ejecución:** UI (Chrome, navegador integrado) · 6742 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** Anchos 500 y 375 px; 11 cotizaciones, un nombre de 80 caracteres
- **Resultado esperado:** Bandeja, Cotizar, Dashboard y Login sin scroll horizontal; paginación visible
- **Resultado obtenido:** Sin scroll horizontal a 500 y 375 px en Bandeja (con nombre de 80 caracteres), Cotizar, Dashboard y Login; paginación visible: true

Evidencia: `dom_snapshot.json` (valores leídos del DOM en Chrome, navegador integrado).
