# TC-074 — Respuesta perdida tras emitir recupera la póliza (regresión FIND-01)

- **Prioridad RBT:** P1
- **Estado:** PASSED
- **Ejecución:** UI (Chrome, navegador integrado) · 1945 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** POST llega al servidor y la respuesta falla
- **Resultado esperado:** La pantalla muestra la póliza ya emitida en el servidor
- **Resultado obtenido:** respuesta perdida tras emitir: servidor Emitida POL-43027529; la pantalla muestra "Póliza emitida correctamente (recuperada tras un corte de conexión)" con póliza POL-43027529; botón deshabilitado=false

Evidencia: `dom_snapshot.json` (valores leídos del DOM en Chrome, navegador integrado).
