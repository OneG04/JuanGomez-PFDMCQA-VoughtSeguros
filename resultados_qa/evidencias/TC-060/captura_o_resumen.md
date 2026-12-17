# TC-060 — Número de tarjeta de 15 dígitos

- **Prioridad RBT:** P1
- **Estado:** PASSED
- **Ejecución:** API · 6 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** 411111111111111
- **Resultado esperado:** Rechaza validación; estado sin cambio
- **Resultado obtenido:** HTTP 400; "El número de tarjeta debe tener 16 dígitos"; estado Cotizada

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
