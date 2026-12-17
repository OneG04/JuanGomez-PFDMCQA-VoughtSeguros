# TC-032 — Tarjeta con 10 cuotas

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** API · 5 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** Tarjeta, cuotas=10
- **Resultado esperado:** Cotización creada (HTTP 201)
- **Resultado obtenido:** HTTP 201; medio Tarjeta; cuotas 10

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
