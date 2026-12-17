# TC-024 — Planes y precios fijos

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** API · 4 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** GET /api/catalogo
- **Resultado esperado:** Básico 480 / Clásico 960 / Premium 1800 con beneficios
- **Resultado obtenido:** primas 480/960/1800; beneficios Premium: 4

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
