# TC-020 — Placa con carácter especial

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** API · 4 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** ABC-12
- **Resultado esperado:** Rechaza placa
- **Resultado obtenido:** HTTP 400; "La placa debe tener 6 caracteres entre letras y números, sin símbolos"

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
