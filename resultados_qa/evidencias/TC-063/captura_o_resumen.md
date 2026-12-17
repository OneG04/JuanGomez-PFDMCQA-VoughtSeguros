# TC-063 — Tarjeta rechazada

- **Prioridad RBT:** P1
- **Estado:** PASSED
- **Ejecución:** API · 7 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** Rechazada ****0002
- **Resultado esperado:** Rechazada; póliza —; EMITIR visible
- **Resultado obtenido:** HTTP 402; Rechazada; póliza null; "El pago con tarjeta fue rechazado. Puede reintentar con otra tarjeta."

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
