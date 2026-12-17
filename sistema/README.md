# Portal Corredor Vought Seguros — sistema de pruebas

Implementa `05-requerimientos-ajustados.md` y `06-historias-usuario-refinadas.md`. Node ≥ 18, **sin dependencias**.

```powershell
cd sistema
node server.js          # http://localhost:3000   (otro puerto: $env:PORT=3055; node server.js)
$env:TEST_MODE=1; node server.js   # entorno de pruebas: habilita POST /api/test/reset
```

Variables: `PORT`, `TEST_MODE=1`, `DATA_FILE`, `LOGIN_MAX_FAILS` (5) y `LOGIN_LOCK_SECONDS` (60) `[SUPUESTO]`.

- **Credenciales de prueba `[SUPUESTO S-06]`:** `corredor01` / `Vought#2026`
- **Tarjetas simuladas `[SUPUESTO S-01]`:** aprobadas `4111111111111111`, `5555555555554444`; rechazadas `4000000000000002`, `5105105105105100` (y cualquier otra tarjeta con formato válido). Vencimiento `MM/AA` futuro (ej. `12/30`), CVV de 3 dígitos.
- **Datos:** se guardan en `sistema/data.json` (se crea solo; bórralo para reiniciar) o `POST /api/test/reset` con sesión activa (**solo con `TEST_MODE=1`**, si no responde 404). Las tarjetas **no** se guardan.
- **Pantallas:** `/login`, `/dashboard`, `/ventas`, `/cotizar`, `/emitir/<ID de 6 dígitos>`.
- **API** (JSON, cookie de sesión `sid`): `POST /api/login`, `POST /api/logout`, `GET /api/catalogo`, `GET|POST /api/cotizaciones`, `GET /api/cotizaciones/:id`, `GET /api/cotizaciones/:id/validar-emision`, `POST /api/cotizaciones/:id/emitir`.

## Reglas implementadas
Placa 6 alfanuméricos (se guarda en mayúsculas) · DNI 8 dígitos · Número 9 dígitos · edad 19–69 `[S-02]` · pasajeros 1–8 · cuotas 0–10 (0 y 1 = directo) · ID de cotización 6 dígitos aleatorios únicos · Nº de póliza `POL-########` único · bandeja descendente, 10 por página · bloqueo "La placa ya ha sido emitida" al clic en EMITIR y al confirmar · Emitida es terminal · reintentos sin límite tras Rechazada · sesión solo con cierre manual · bloqueo de login 60 s tras 5 fallos `[SUPUESTO]` · errores de red con mensaje y recuperación de la póliza · un intento de emisión bloqueado no modifica la cotización · edad solo con dígitos sin ceros a la izquierda y textos sin caracteres de control `[SUPUESTO]` · Enter avanza los pasos y las pantallas se adaptan a 375 px.

## Pendientes de confirmar con el PO
S-01 tarjetas definitivas · S-02 edad 18/70 · S-03 formato de "Número" · textos exactos de mensajes · catálogo de marcas/modelos/usos · formato del Nº de póliza.

## Cómo reproducir las pruebas
```powershell
cd sistema
$env:TEST_MODE=1; $env:PORT=3055; node server.js      # terminal 1 (entorno de pruebas)
cd ..\pruebas
node casos-api.js                                        # 54 casos por HTTP → pruebas/api-results.json
node generar-reporte.js; python generar-ppt.py           # reporte, evidencias y presentación en resultados_qa/
```
Los 27 casos de interfaz se ejecutaron en el navegador integrado (Chrome) y sus resultados están en `pruebas/ui-results.json`. Las sesiones exploratorias están en `resultados_qa/exploratorias/` y los experimentos por HTTP en `pruebas/exploratorias-api.js`.

## Estado de los hallazgos exploratorios
FIND-01 a FIND-07 corregidos y reverificados (TC-071 a TC-081). Pendiente solo confirmar con el PO los valores marcados `[SUPUESTO]`.
