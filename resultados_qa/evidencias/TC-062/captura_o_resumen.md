# TC-062 — CVV de 2 dígitos

- **Prioridad RBT:** P1
- **Estado:** PASSED
- **Ejecución:** API · 5 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** CVV 12
- **Resultado esperado:** Rechaza validación
- **Resultado obtenido:** HTTP 400; "El CVV debe tener 3 dígitos"; estado Cotizada

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
