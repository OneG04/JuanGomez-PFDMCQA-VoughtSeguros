# TC-078 — La pantalla de login muestra el bloqueo temporal (regresión FIND-06)

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** UI (Chrome, navegador integrado) · 2890 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** usuario bloqueo-ui, 6 claves incorrectas desde el formulario
- **Resultado esperado:** Intentos 1–5 con mensaje genérico; 6.º con aviso de espera; sin errores técnicos
- **Resultado obtenido:** intentos 1–5: "Usuario o contraseña incorrectos"; intento 6: "Demasiados intentos fallidos. Espere un momento e intente nuevamente."; botón habilitado: true

Evidencia: `dom_snapshot.json` (valores leídos del DOM en Chrome, navegador integrado).
