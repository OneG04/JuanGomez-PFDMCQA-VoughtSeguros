# TC-073 — Corte de red no bloquea la pantalla (regresión FIND-01)

- **Prioridad RBT:** P1
- **Estado:** PASSED
- **Ejecución:** UI (Chrome, navegador integrado) · 3782 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** fetch rechazado al emitir y al ingresar
- **Resultado esperado:** Mensaje comprensible, botón habilitado y reintento posible
- **Resultado obtenido:** emisión sin red: mensaje "No pudimos conectar con el servidor. Revise su conexión e intente nuevamente.", botón deshabilitado=false, excepciones sin manejar=0; al restablecer la red el reintento emite (POL-25914558); login sin red: "No pudimos conectar con el servidor. Revise su conexión e intente nuevamente.", botón deshabilitado=false

Evidencia: `dom_snapshot.json` (valores leídos del DOM en Chrome, navegador integrado).
