# TC-064 — Reintento aprobado tras rechazo

- **Prioridad RBT:** P1
- **Estado:** PASSED
- **Ejecución:** API · 8 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** Rechazo luego aprobada
- **Resultado esperado:** Emitida, mismo ID, póliza única
- **Resultado obtenido:** HTTP 200; Emitida; id 357859=357859

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
