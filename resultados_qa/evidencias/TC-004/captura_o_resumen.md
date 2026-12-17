# TC-004 — Campos vacíos en Login

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** UI (Chrome, navegador integrado) · 416 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** usuario "", clave ""
- **Resultado esperado:** No ingresa; indica campos obligatorios
- **Resultado obtenido:** mensaje: "Ingrese su usuario y contraseña (campos obligatorios)"; ruta: /login; peticiones al servidor: 0

Evidencia: `dom_snapshot.json` (valores leídos del DOM en Chrome, navegador integrado).
