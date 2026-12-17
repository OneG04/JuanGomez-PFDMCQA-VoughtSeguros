# TC-011 — Orden descendente por fecha de creación

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** API · 13 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** 3 cotizaciones creadas en orden
- **Resultado esperado:** Cot-3, Cot-2, Cot-1
- **Resultado obtenido:** orden devuelto: 055762, 169493, 350483 (creadas: 350483, 169493, 055762)

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
