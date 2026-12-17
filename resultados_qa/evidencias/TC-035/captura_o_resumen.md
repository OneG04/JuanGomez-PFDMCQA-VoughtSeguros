# TC-035 — IDs de cotización únicos de 6 dígitos

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** API · 44 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** 20 cotizaciones
- **Resultado esperado:** 20 IDs distintos de 6 dígitos
- **Resultado obtenido:** 20 únicos; ejemplo: 766278, 973192, 129812, 114308, 695806

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
