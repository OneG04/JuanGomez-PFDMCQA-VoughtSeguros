# TC-079 — Formatos de edad y nombre estrictos (FIND-05)

- **Prioridad RBT:** P2
- **Estado:** PASSED
- **Ejecución:** API · 19 ms · 2026-12-09
- **Entorno:** http://localhost:3055 (sistema de pruebas, ver sistema/README.md)
- **Datos de entrada:** edad "0035","035","+35","3 5"; nombre con NUL, salto de línea y tabulación; nombre "Ñuñez O'Connor 🚗"
- **Resultado esperado:** Edad con ceros a la izquierda/signo y nombres con caracteres de control se rechazan; Unicode válido se acepta
- **Resultado obtenido:** edad "0035"→400; edad "035"→400; edad "+35"→400; edad "3 5"→400; nombre NUL→cotizar 400, emitir 400; nombre LF→cotizar 400, emitir 400; nombre TAB→cotizar 400, emitir 400; nombre Unicode→201; edad "35"→200

Evidencia: `request_response.json` (peticiones y respuestas HTTP; contraseñas, número de tarjeta y CVV enmascarados).
