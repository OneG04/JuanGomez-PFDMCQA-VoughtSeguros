# TC-059 — Datos de tarjeta no visibles ni guardados

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** UI (Chrome, navegador integrado) · 2408 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** Tarjeta aprobada ****1111
- **Resultado esperado:** Sin número completo ni CVV en pantalla, Bandeja, API ni almacenamiento
- **Resultado obtenido:** emisión con tarjeta OK; campos vaciados: true; número completo en pantalla final: false, Bandeja: false, API: false, almacenamiento/cookies: false

Evidencia: `dom_snapshot.json` (valores leídos del DOM en Chrome, navegador integrado).
