# TC-065 — Rechazos consecutivos sin límite

- **Prioridad RBT:** P1
- **Estado:** PASSED
- **Ejecución:** API · 11 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** 3 rechazos con ****0002
- **Resultado esperado:** Cada intento permitido; sigue Rechazada
- **Resultado obtenido:** estados HTTP 402,402,402; estado final Rechazada

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
