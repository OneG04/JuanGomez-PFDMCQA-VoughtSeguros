# TC-038 — Bloqueo por placa ya emitida

- **Prioridad RBT:** P1
- **Estado:** PASSED
- **Ejecución:** API · 10 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** Cot-A Emitida, Cot-B Cotizada, ABC123
- **Resultado esperado:** "La placa ya ha sido emitida"; sigue Cotizada
- **Resultado obtenido:** HTTP 409; "La placa ya ha sido emitida"; estado B: Cotizada

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
