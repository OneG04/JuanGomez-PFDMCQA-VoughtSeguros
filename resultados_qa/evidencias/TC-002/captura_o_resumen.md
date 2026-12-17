# TC-002 — Rechazar contraseña incorrecta

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** API · 2 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** corredor01 / Clave#999
- **Resultado esperado:** Permanece en Login; mensaje genérico
- **Resultado obtenido:** HTTP 401; mensaje: "Usuario o contraseña incorrectos"

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
