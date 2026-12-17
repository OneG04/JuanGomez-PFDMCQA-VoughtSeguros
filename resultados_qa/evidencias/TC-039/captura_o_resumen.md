# TC-039 — Cotizaciones hermanas siguen Cotizadas y no emisibles

- **Prioridad RBT:** P1
- **Estado:** PASSED
- **Ejecución:** API · 13 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** Cot-A, B, C ABC123
- **Resultado esperado:** A y C bloqueadas tras emitir B
- **Resultado obtenido:** emitir B 200; A→409 (Cotizada); C→409 (Cotizada)

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
