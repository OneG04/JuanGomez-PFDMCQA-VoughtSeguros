# TC-061 — Tarjeta vencida

- **Prioridad RBT:** P1
- **Estado:** PASSED
- **Ejecución:** API · 6 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** venc. 01/24
- **Resultado esperado:** Rechaza validación
- **Resultado obtenido:** HTTP 400; "La tarjeta está vencida"; estado Cotizada

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
