# TC-045 — Edad 18 [S-02]

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** API · 4 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** edad 18
- **Resultado esperado:** Rechaza
- **Resultado obtenido:** HTTP 400; La edad debe ser un número entero, mayor de 18 y menor de 70 años (sin ceros a la izquierda)

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
