# TC-050 — DNI de 7 y de 9 dígitos en emisión

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** API · 9 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** 4587963 y 458796321
- **Resultado esperado:** Rechaza ambos
- **Resultado obtenido:** 7 díg.→400; 9 díg.→400

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
