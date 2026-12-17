# TC-034 — Resumen de cotización

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** UI (Chrome, navegador integrado) · 2 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** UI1234→XYZ789 / Premium / Kia Rio / Tarjeta 2 cuotas
- **Resultado esperado:** Datos de 3 pasos; ID de 6 dígitos; estado Cotizada
- **Resultado obtenido:** resumen: ID de cotización | 629405 | Estado | Cotizada | Nº de póliza | — | Contratante | Ana Prueba | DNI | 45879632 | Plan | Premium · S/ 1,800 anual | Placa | XYZ789 | Vehículo | Kia Rio | Uso | Particular | Pasajeros | 5 | Forma de pago | Tarjeta · 2 cuotas sin intereses

Evidencia: `dom_snapshot.json` (valores leídos del DOM en Chrome, navegador integrado).
