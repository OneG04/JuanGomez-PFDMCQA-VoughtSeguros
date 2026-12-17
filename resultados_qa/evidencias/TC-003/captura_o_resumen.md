# TC-003 — Mismo mensaje con usuario inexistente

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** API · 3 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** noexiste99 / ***
- **Resultado esperado:** Mensaje idéntico al de contraseña incorrecta
- **Resultado obtenido:** HTTP 401; "Usuario o contraseña incorrectos" vs "Usuario o contraseña incorrectos"

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
