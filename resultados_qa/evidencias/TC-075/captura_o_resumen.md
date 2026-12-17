# TC-075 — Bloqueo temporal de login tras 5 intentos fallidos (FIND-06)

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** API · 11 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** usuario inexistente bloqueo01, 5 claves incorrectas + 1 más; luego corredor01 válido
- **Resultado esperado:** Intentos 1–5: 401; 6.º: 429; otros usuarios no se ven afectados
- **Resultado obtenido:** HTTP intentos 1-6: 401,401,401,401,401,429; mensaje: "Demasiados intentos fallidos. Espere un momento e intente nuevamente."; login válido de otro usuario: 200

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
