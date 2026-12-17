# TC-053 — Emisión al contado → Emitida de inmediato

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** API · 14 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** Contado
- **Resultado esperado:** Estado Emitida; Nº de póliza visible
- **Resultado obtenido:** HTTP 200; estado Emitida; póliza POL-30433835

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
