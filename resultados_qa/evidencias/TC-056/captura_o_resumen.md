# TC-056 — Cambiar de Tarjeta a Contado

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** API · 7 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** Cotización Tarjeta/4 cuotas → Contado
- **Resultado esperado:** Emitida sin cuotas
- **Resultado obtenido:** HTTP 200; medio Contado; cuotas null

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
