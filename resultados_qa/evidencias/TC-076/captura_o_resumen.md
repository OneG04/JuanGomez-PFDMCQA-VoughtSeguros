# TC-076 — El bloqueo impide incluso la clave correcta y se levanta solo (FIND-06)

- **Prioridad RBT:** P1
- **Estado:** PASSED
- **Ejecución:** API · 2629 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** Instancia aparte con LOGIN_LOCK_SECONDS=2; corredor01
- **Resultado esperado:** Con 5 fallos: clave correcta → 429 + Retry-After; tras el tiempo → 200; un éxito reinicia el contador
- **Resultado obtenido:** éxito intermedio: 200; tras reinicio y 4 fallos: 200; tras 5 fallos clave correcta: 429 (Retry-After 2s); pasado el bloqueo: 200

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
