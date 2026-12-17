# TC-010 — Columnas y Nº de póliza por estado

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** UI (Chrome, navegador integrado) · 741 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** 1 Cotizada, 1 Emitida, 1 Rechazada
- **Resultado esperado:** 7 columnas; póliza "—" en Cotizada/Rechazada, número en Emitida
- **Resultado obtenido:** columnas: ID | Contratante | Marca | Placa | Estado | Nº de póliza | Acción; póliza Emitida=POL-02999865, Cotizada=—, Rechazada=—

Evidencia: `dom_snapshot.json` (valores leídos del DOM en Chrome, navegador integrado).
