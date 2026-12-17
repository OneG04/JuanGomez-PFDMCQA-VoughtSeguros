# TC-057 — Cambiar de Contado a Tarjeta

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** API · 8 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** Contado → Tarjeta 4111…1111
- **Resultado esperado:** Pide tarjeta y procesa
- **Resultado obtenido:** sin tarjeta→400 (Ingrese los datos de la tarjeta); con tarjeta→200

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
