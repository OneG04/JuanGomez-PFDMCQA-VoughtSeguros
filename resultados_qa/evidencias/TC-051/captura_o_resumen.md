# TC-051 — Cada campo obligatorio vacío

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** API · 10 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** DNI, Número, Nombre, Apellidos, Edad vacíos uno a uno
- **Resultado esperado:** No emite; señala el campo
- **Resultado obtenido:** dni→400, numero→400, nombre→400, apellidos→400, edad→400

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
