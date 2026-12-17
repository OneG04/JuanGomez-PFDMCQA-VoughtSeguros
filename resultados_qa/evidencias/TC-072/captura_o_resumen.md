# TC-072 — Elegir plan con teclado (regresión FIND-03)

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** UI (Chrome, navegador integrado) · 3 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** Enter sobre Básico; Espacio sobre Premium
- **Resultado esperado:** Enter y Espacio seleccionan el plan; aria-checked se actualiza
- **Resultado obtenido:** Enter selecciona Básico (aria-checked=true); Espacio selecciona Premium (aria-checked=true) y deselecciona Básico; role="radio"

Evidencia: `dom_snapshot.json` (valores leídos del DOM en Chrome, navegador integrado).
