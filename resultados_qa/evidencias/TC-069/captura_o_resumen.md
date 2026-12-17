# TC-069 — XSS en nombre

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** UI (Chrome, navegador integrado) · 1255 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** <script>alert(1)</script> y <img onerror>
- **Resultado esperado:** No se ejecuta script; se muestra como texto
- **Resultado obtenido:** nombre guardado como texto; <script> en la tabla: 0; <img> inyectados: 0; onerror ejecutado: false

Evidencia: `dom_snapshot.json` (valores leídos del DOM en Chrome, navegador integrado).
