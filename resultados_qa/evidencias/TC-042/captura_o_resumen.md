# TC-042 — Doble clic en EMITIR

- **Prioridad RBT:** P1
- **Estado:** PASSED
- **Ejecución:** UI (Chrome, navegador integrado) · 944 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** Doble clic sobre EMITIR
- **Resultado esperado:** Se abre una sola emisión; sin duplicados
- **Resultado obtenido:** dos clics seguidos → peticiones validar-emision: 1; botón deshabilitado: true; ruta final: /emitir/369714

Evidencia: `dom_snapshot.json` (valores leídos del DOM en Chrome, navegador integrado).
