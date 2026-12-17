# TC-033 — Listbox de cuotas 0–10

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** UI (Chrome, navegador integrado) · 0 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** —
- **Resultado esperado:** Opciones 0–10 exclusivamente; deshabilitado sin tarjeta
- **Resultado obtenido:** listbox cuotas: 0,1,2,3,4,5,6,7,8,9,10; deshabilitado sin tarjeta: true; habilitado con Tarjeta: true; 11 ofrecido: false

Evidencia: `dom_snapshot.json` (valores leídos del DOM en Chrome, navegador integrado).
