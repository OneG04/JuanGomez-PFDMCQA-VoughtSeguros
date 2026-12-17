# TC-007 — Inyección SQL en usuario

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** API · 2 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** usuario ' OR 1=1 --
- **Resultado esperado:** No ingresa; mensaje genérico; sin error técnico
- **Resultado obtenido:** HTTP 401; "Usuario o contraseña incorrectos"

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
