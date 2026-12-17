# TC-077 — El endpoint de reinicio no existe fuera de TEST_MODE (FIND-07)

- **Prioridad RBT:** P1
- **Estado:** PASSED
- **Ejecución:** API · 208 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** Instancia aparte sin TEST_MODE
- **Resultado esperado:** POST /api/test/reset → 404 sin TEST_MODE; los datos no se borran
- **Resultado obtenido:** login 200; cotización creada 201; POST /api/test/reset → 404; cotizaciones tras el intento: 1

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
