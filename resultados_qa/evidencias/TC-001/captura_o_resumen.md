# TC-001 — Iniciar sesión con credenciales válidas

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** API · 8 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** corredor01 / ***
- **Resultado esperado:** Se muestra el Dashboard
- **Resultado obtenido:** login HTTP 200; GET /dashboard con sesión HTTP 200

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
