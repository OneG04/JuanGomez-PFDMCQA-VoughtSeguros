# TC-071 — Emisión bloqueada por placa no modifica la cotización (FIND-02)

- **Prioridad RBT:** P1
- **Estado:** PASSED
- **Ejecución:** API · 10 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** Cot AAA111 intenta emitir con placa ZZZ999 (ya emitida)
- **Resultado esperado:** HTTP 409 y la cotización conserva su placa original y estado Cotizada
- **Resultado obtenido:** HTTP 409; "La placa ya ha sido emitida"; placa tras el intento: AAA111; estado: Cotizada

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
