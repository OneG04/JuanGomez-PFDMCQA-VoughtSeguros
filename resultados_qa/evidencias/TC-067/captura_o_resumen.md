# TC-067 — ID de cotización manipulado en URL/API

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** API · 9 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** IDs 000001, 999999, abc, ../1 [un solo corredor: IDOR entre corredores no verificable]
- **Resultado esperado:** 404 sin datos ni error 500
- **Resultado obtenido:** 000001→404, 999999→404, abc→404, ..%2F1→404; emitir 000001→404

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
