# TC-066 — Doble envío simultáneo de pago

- **Prioridad RBT:** P1
- **Estado:** PASSED
- **Ejecución:** API · 11 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** 2 POST paralelos tarjeta aprobada
- **Resultado esperado:** Una sola póliza; segundo envío rechazado
- **Resultado obtenido:** HTTP 200,409; cotizaciones con póliza: 1

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
