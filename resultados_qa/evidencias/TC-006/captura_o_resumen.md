# TC-006 — Acceso a pantallas por URL sin sesión

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** API · 10 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** URLs /dashboard, /ventas, /cotizar, /emitir/123456 sin cookie
- **Resultado esperado:** Redirige a Login
- **Resultado obtenido:** /dashboard→302 /login | /ventas→302 /login | /cotizar→302 /login | /emitir/123456→302 /login

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
