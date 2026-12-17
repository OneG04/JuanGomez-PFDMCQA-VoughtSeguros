# TC-023 — DNI con letra

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** API · 3 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** 4587963A
- **Resultado esperado:** Rechaza DNI
- **Resultado obtenido:** HTTP 400; "El DNI debe tener 8 dígitos numéricos"

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
