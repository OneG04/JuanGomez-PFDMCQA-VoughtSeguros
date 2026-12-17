# TC-040 — Rechazada bloqueada si otra con la placa está Emitida

- **Prioridad RBT:** P1
- **Estado:** PASSED
- **Ejecución:** API · 11 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** Cot-A Rechazada, Cot-B Emitida, ABC123
- **Resultado esperado:** Bloqueo; sigue Rechazada
- **Resultado obtenido:** A tras rechazo: Rechazada; validar→409 "La placa ya ha sido emitida"; estado final A: Rechazada

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
