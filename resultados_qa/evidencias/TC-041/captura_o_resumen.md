# TC-041 — No reemitir una Emitida con Atrás/Adelante

- **Prioridad RBT:** P1
- **Estado:** PASSED
- **Ejecución:** UI (Chrome, navegador integrado) · 1663 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** Emisión contado BCK001 + Atrás/Adelante + reenvío
- **Resultado esperado:** No genera segunda póliza; el Nº no cambia
- **Resultado obtenido:** tras Atrás→/ventas y Adelante→ /emitir: mensaje "Esta cotización ya fue emitida Volver a Venta vehicular"; formulario visible: false; póliza sin cambio: POL-89994872; reenvío por API HTTP 409

Evidencia: `dom_snapshot.json` (valores leídos del DOM en Chrome, navegador integrado).
