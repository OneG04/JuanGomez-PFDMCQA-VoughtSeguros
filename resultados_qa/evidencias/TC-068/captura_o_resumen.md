# TC-068 — Manipular precio del plan en la petición

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** API · 5 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** POST con prima:1 en plan Básico
- **Resultado esperado:** La prima sigue siendo S/ 480
- **Resultado obtenido:** HTTP 201; prima devuelta 480

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
