# TC-005 — Contraseña enmascarada

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** UI (Chrome, navegador integrado) · 0 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** contraseña de 11 caracteres (enmascarada)
- **Resultado esperado:** Se ve como puntos/asteriscos
- **Resultado obtenido:** input#clave type="password"; el valor escrito (11 caracteres) no se muestra como texto

Evidencia: `dom_snapshot.json` (valores leídos del DOM en Chrome, navegador integrado).
