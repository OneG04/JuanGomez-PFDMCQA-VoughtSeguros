# Casos de prueba priorizados

- **Estado:** APROBADO
- **Aprobado por:** Usuario (confirmación en el chat)
- **Fecha de aprobación:** 2026-12-10
- **Generado:** 2026-12-10
- **Base URL:** http://localhost:3000

## Resumen
| Orden | ID | Flujo | Medio de pago | Capa | Score I×P | Motivo de priorización |
|---|---|---|---|---|---|---|
| 1 | CP-01-WEB-TARJETA | Emitir póliza | Tarjeta | WEB | 20 | Módulo Crítico P1: cierra la venta; un estado mal asignado deja pólizas sin cobro |
| 2 | CP-01-API-TARJETA | Emitir póliza | Tarjeta | API | 20 | Ídem, verificado contra el endpoint de emisión |
| 3 | CP-02-WEB-CONTADO | Emitir póliza | Contado | WEB | 15 | Genera el documento de valor (póliza) y su Nº único |
| 4 | CP-02-API-CONTADO | Emitir póliza | Contado | API | 15 | Ídem, capa API |
| 5 | CP-03-WEB-CONTADO | Cotizar | Contado | WEB | 15 | Puerta de entrada del negocio; lógica nueva de medio de pago/cuotas |
| 6 | CP-03-WEB-TARJETA | Cotizar | Tarjeta | WEB | 15 | Ídem, con cuotas sin intereses |
| 7 | CP-03-API-CONTADO | Cotizar | Contado | API | 15 | Ídem, capa API |
| 8 | CP-03-API-TARJETA | Cotizar | Tarjeta | API | 15 | Ídem, capa API |
| 9 | CP-04-WEB | Consultar en la bandeja de ventas | N/A (la Bandeja no muestra ni procesa pago) | WEB | 12 | Único punto de consulta de estados y Nº de póliza; orden nuevo |
| 10 | CP-04-API | Consultar en la bandeja de ventas | N/A | API | 12 | Ídem, capa API |

Notas de ejecución comunes a todos los casos:
- Login no es un caso: es precondición (POST `/api/login` en API; pantalla `/login` en WEB). Credenciales por variable de entorno (`USUARIO`=corredor01, `CLAVE`; ver S-06 de la matriz).
- Ejecutar en serie (un solo worker): existe un único corredor y una única Bandeja compartida.
- La persistencia es `sistema/data.json`; NO usar `/api/test/reset` entre casos (borra todo y solo existe con `TEST_MODE=1`). La unicidad se garantiza con placas únicas.
- Tarjeta aprobada simulada (S-01, confirmada en `server.js`): `4111111111111111`. Vencimiento `12/99` para no depender del reloj (la matriz usa `12/28`, que caducará).
- "Placa única": 6 caracteres `[A-Z0-9]` generados por ejecución (p. ej. prefijo fijo de 1 letra + 5 caracteres base36 aleatorios o derivados de timestamp). Una placa ya emitida bloquea toda emisión posterior con esa placa.

## Casos

### CP-01-WEB-TARJETA · Emitir póliza con tarjeta aprobada
- **Flujo:** Emitir póliza
- **Medio de pago:** Tarjeta
- **Capa:** WEB
- **Pareja:** CP-01-API-TARJETA
- **Derivado:** no
- **TC de origen:** TC-058, TC-055, TC-043, TC-052, TC-037
- **Riesgo:** I=5, P=4, score=20
- **Precondiciones:** Corredor con sesión iniciada. Existe una cotización en estado Cotizada con medio Tarjeta y 4 cuotas, creada como fixture de datos (no es parte de la verificación) con la placa única; ninguna cotización Emitida usa esa placa.
- **Datos:** usuario=ENV:USUARIO, clave=ENV:CLAVE, placa=ÚNICA_POR_EJECUCIÓN, cotización: dni=45879632, nombre="Carlos Quispe Rojas", plan=Clasico, marca=Toyota, modelo=Corolla, uso=Particular, pasajeros=5, medioPago=Tarjeta, cuotas=4. Emisión: numero=987654321, nombre=Carlos, apellidos=Quispe Rojas, edad=35, tarjeta=4111111111111111, titular=CARLOS QUISPE, vencimiento=12/99, cvv=123
- **Dato único requerido:** Placa nueva en cada ejecución (la cotización queda Emitida y bloquea la placa para siempre)
- **Pasos:**
  1. Abrir `/ventas` (Venta vehicular) y localizar la fila `tr[data-id="<ID>"]` de la cotización.
  2. Pulsar el botón `button[data-emitir="<ID>"]` (EMITIR). Se navega a `/emitir/<ID>`.
  3. En el Paso 1 (`#p1`), verificar precarga: `#dni`=45879632, `#nombre`="Carlos Quispe Rojas", `#placa`=placa de la cotización.
  4. Completar `#numero`=987654321, `#nombre`=Carlos, `#apellidos`="Quispe Rojas", `#edad`=35. Pulsar `#sig1` (Continuar).
  5. En el Paso 2 (`#p2`), verificar que `#medio`=Tarjeta (heredado), `#bloque-tarjeta` visible y `#cuotas`=4.
  6. Completar `#tnum`=4111111111111111, `#ttit`=CARLOS QUISPE, `#tven`=12/99, `#tcvv`=123. Pulsar `#emitir` (Emitir póliza).
  7. Pulsar "Ir a Venta vehicular" (enlace en `#fin`, href `/ventas`) y revisar la fila `tr[data-id="<ID>"]`.
- **Resultado esperado:**
  - Se muestra `#fin` con `#fin-titulo` = "Póliza emitida correctamente".
  - `#fin-poliza` tiene formato `POL-` + 8 dígitos.
  - `#fin-detalle` muestra Estado=Emitida, Cotización=<ID>, Placa=placa usada, Pago="Tarjeta (datos no almacenados)".
  - Los campos `#tnum`, `#ttit`, `#tven`, `#tcvv` quedan vacíos tras enviar.
  - En la Bandeja la fila muestra Estado "Emitida", el mismo Nº de póliza y no tiene botón EMITIR.

### CP-01-API-TARJETA · Emitir póliza con tarjeta aprobada
- **Flujo:** Emitir póliza
- **Medio de pago:** Tarjeta
- **Capa:** API
- **Pareja:** CP-01-WEB-TARJETA
- **Derivado:** sí
- **TC de origen:** TC-058, TC-055, TC-043, TC-052, TC-037
- **Riesgo:** I=5, P=4, score=20
- **Precondiciones:** Servidor activo. Cotización creada en el mismo caso vía POST `/api/cotizaciones` con medio Tarjeta, cuotas 4 y placa única (paso de preparación, se valida su 201).
- **Datos:** usuario=ENV:USUARIO, clave=ENV:CLAVE, placa=ÚNICA_POR_EJECUCIÓN; mismos datos de cotización y emisión que CP-01-WEB-TARJETA
- **Dato único requerido:** Placa nueva en cada ejecución
- **Autenticación:** Cookie de sesión `sid`. Se obtiene con POST `/api/login` y cuerpo `{"usuario":"<USUARIO>","clave":"<CLAVE>"}` (200, cabecera `Set-Cookie: sid=...; HttpOnly`); se reenvía en cada petición posterior.
- **Pasos:**
  1. Autenticarse (POST `/api/login`).
  2. Crear cotización (POST `/api/cotizaciones`) y guardar `id`.
  3. Validar emisión (GET `/api/cotizaciones/<id>/validar-emision`).
  4. Emitir (POST `/api/cotizaciones/<id>/emitir`).
  5. Consultar (GET `/api/cotizaciones/<id>`).
- **Petición:**
  - Paso 2: `POST /api/cotizaciones` cuerpo `{"placa":"<PLACA>","dni":"45879632","nombre":"Carlos Quispe Rojas","plan":"Clasico","marca":"Toyota","modelo":"Corolla","uso":"Particular","pasajeros":5,"medioPago":"Tarjeta","cuotas":4}`
  - Paso 4: `POST /api/cotizaciones/<id>/emitir` cuerpo `{"placa":"<PLACA>","medioPago":"Tarjeta","cuotas":4,"contratante":{"dni":"45879632","numero":"987654321","nombre":"Carlos","apellidos":"Quispe Rojas","edad":35},"tarjeta":{"numero":"4111111111111111","titular":"CARLOS QUISPE","vencimiento":"12/99","cvv":"123"}}`
- **Resultado esperado:**
  - Paso 2: 201, `estado`="Cotizada", `poliza`=null, `medioPago`="Tarjeta", `cuotas`=4, `id` de 6 dígitos.
  - Paso 3: 200, `ok`=true.
  - Paso 4: 200, `ok`=true, `cotizacion.estado`="Emitida", `cotizacion.poliza` con formato `POL-\d{8}`, `cotizacion.contratante`="Carlos Quispe Rojas", `cotizacion.placa`=<PLACA>.
  - Ninguna respuesta (pasos 4 y 5) contiene número de tarjeta, titular ni CVV.
  - Paso 5: 200, `estado`="Emitida" y mismo `poliza` que en el paso 4.

### CP-02-WEB-CONTADO · Emitir póliza al contado
- **Flujo:** Emitir póliza
- **Medio de pago:** Contado
- **Capa:** WEB
- **Pareja:** CP-02-API-CONTADO
- **Derivado:** no
- **TC de origen:** TC-053, TC-043, TC-052, TC-037
- **Riesgo:** I=5, P=3, score=15
- **Precondiciones:** Corredor con sesión iniciada. Existe una cotización Cotizada con medio Contado, creada como fixture de datos (no es parte de la verificación) con placa única; ninguna Emitida usa esa placa.
- **Datos:** usuario=ENV:USUARIO, clave=ENV:CLAVE, placa=ÚNICA_POR_EJECUCIÓN, cotización: dni=45879632, nombre="Carlos Quispe Rojas", plan=Clasico, marca=Toyota, modelo=Corolla, uso=Particular, pasajeros=5, medioPago=Contado. Emisión: numero=987654321, nombre=Carlos, apellidos=Quispe Rojas, edad=35
- **Dato único requerido:** Placa nueva en cada ejecución
- **Pasos:**
  1. Abrir `/ventas` y localizar la fila `tr[data-id="<ID>"]`.
  2. Pulsar `button[data-emitir="<ID>"]` (EMITIR). Se navega a `/emitir/<ID>`.
  3. En `#p1`, verificar precarga de `#dni`=45879632, `#nombre`="Carlos Quispe Rojas" y `#placa`.
  4. Completar `#numero`=987654321, `#nombre`=Carlos, `#apellidos`="Quispe Rojas", `#edad`=35. Pulsar `#sig1`.
  5. En `#p2`, verificar `#medio`=Contado y `#bloque-tarjeta` oculto.
  6. Pulsar `#emitir` (Emitir póliza).
  7. Pulsar "Ir a Venta vehicular" y revisar la fila `tr[data-id="<ID>"]`.
- **Resultado esperado:**
  - `#fin` visible con `#fin-titulo` = "Póliza emitida correctamente".
  - `#fin-poliza` con formato `POL-` + 8 dígitos.
  - `#fin-detalle`: Estado=Emitida, Pago=Contado.
  - En la Bandeja la fila muestra Estado "Emitida", el mismo Nº de póliza y sin botón EMITIR.

### CP-02-API-CONTADO · Emitir póliza al contado
- **Flujo:** Emitir póliza
- **Medio de pago:** Contado
- **Capa:** API
- **Pareja:** CP-02-WEB-CONTADO
- **Derivado:** sí
- **TC de origen:** TC-053, TC-043, TC-052, TC-037
- **Riesgo:** I=5, P=3, score=15
- **Precondiciones:** Servidor activo. Cotización creada en el mismo caso vía POST `/api/cotizaciones` con medio Contado y placa única.
- **Datos:** usuario=ENV:USUARIO, clave=ENV:CLAVE, placa=ÚNICA_POR_EJECUCIÓN; datos como CP-02-WEB-CONTADO
- **Dato único requerido:** Placa nueva en cada ejecución
- **Autenticación:** Cookie `sid` obtenida con POST `/api/login` `{"usuario":"<USUARIO>","clave":"<CLAVE>"}` (200 + `Set-Cookie`).
- **Pasos:**
  1. Autenticarse.
  2. Crear cotización y guardar `id`.
  3. Validar emisión (GET `/api/cotizaciones/<id>/validar-emision`).
  4. Emitir (POST `/api/cotizaciones/<id>/emitir`).
  5. Consultar (GET `/api/cotizaciones/<id>`).
- **Petición:**
  - Paso 2: `POST /api/cotizaciones` cuerpo `{"placa":"<PLACA>","dni":"45879632","nombre":"Carlos Quispe Rojas","plan":"Clasico","marca":"Toyota","modelo":"Corolla","uso":"Particular","pasajeros":5,"medioPago":"Contado"}`
  - Paso 4: `POST /api/cotizaciones/<id>/emitir` cuerpo `{"placa":"<PLACA>","medioPago":"Contado","contratante":{"dni":"45879632","numero":"987654321","nombre":"Carlos","apellidos":"Quispe Rojas","edad":35}}`
- **Resultado esperado:**
  - Paso 2: 201, `estado`="Cotizada", `medioPago`="Contado", `cuotas`=null.
  - Paso 3: 200, `ok`=true.
  - Paso 4: 200, `ok`=true, `cotizacion.estado`="Emitida", `cotizacion.poliza` con formato `POL-\d{8}`, `cotizacion.cuotas`=null, `cotizacion.medioPago`="Contado".
  - Paso 5: 200, `estado`="Emitida" y mismo `poliza`.

### CP-03-WEB-CONTADO · Cotizar seguro vehicular al contado
- **Flujo:** Cotizar
- **Medio de pago:** Contado
- **Capa:** WEB
- **Pareja:** CP-03-API-CONTADO
- **Derivado:** no
- **TC de origen:** TC-017, TC-034, TC-029, TC-016
- **Riesgo:** I=5, P=3, score=15
- **Precondiciones:** Corredor con sesión iniciada y en `/dashboard`.
- **Datos:** usuario=ENV:USUARIO, clave=ENV:CLAVE, placa=ÚNICA_POR_EJECUCIÓN, dni=45879632, nombre="Ana Prueba", plan=Clásico (`data-plan="Clasico"`), pasajeros=5, marca=Toyota, modelo=Corolla, uso=Particular, medio=Contado
- **Dato único requerido:** Ninguno obligatorio (cotizar no valida placa duplicada); se recomienda placa única para no interferir con otros casos. El ID de cotización es aleatorio y se lee del resumen.
- **Pasos:**
  1. En el Dashboard pulsar `#op-cotizar` (Nueva cotización). Se abre `/cotizar` en el Paso 1 (`#p1`).
  2. Completar `#placa`, `#dni`=45879632, `#nombre`="Ana Prueba". Elegir el plan con clic en `.plan[data-plan="Clasico"]`. Pulsar `#sig1`.
  3. En `#p2`, verificar que `#placa2` está precargada con la placa en mayúsculas. Elegir `#pasajeros`=5, `#marca`=Toyota, `#modelo`=Corolla, `#uso`=Particular. Pulsar `#sig2`.
  4. En `#p3`, elegir `#medio`=Contado y verificar que `#cuotas` está deshabilitado. Pulsar `#fin` (Finalizar cotización).
- **Resultado esperado:**
  - Se muestra `#res` (Resumen de la cotización) con `#detalle` que contiene: ID de cotización de 6 dígitos, Estado=Cotizada, Nº de póliza="—", Contratante="Ana Prueba", DNI=45879632, Plan="Clásico · S/ 960 anual", Placa=placa en mayúsculas, Vehículo="Toyota Corolla", Uso=Particular, Pasajeros=5, Forma de pago="Contado".
  - Están visibles `#continuar-emision` ("Continuar a emisión") y `#ir-ventas` ("Ir a Venta vehicular").

### CP-03-WEB-TARJETA · Cotizar seguro vehicular con tarjeta en cuotas
- **Flujo:** Cotizar
- **Medio de pago:** Tarjeta
- **Capa:** WEB
- **Pareja:** CP-03-API-TARJETA
- **Derivado:** no
- **TC de origen:** TC-017, TC-034, TC-030, TC-031, TC-032, TC-016
- **Riesgo:** I=5, P=3, score=15
- **Precondiciones:** Corredor con sesión iniciada y en `/dashboard`.
- **Datos:** usuario=ENV:USUARIO, clave=ENV:CLAVE, placa=ÚNICA_POR_EJECUCIÓN, dni=45879632, nombre="Ana Prueba", plan=Clásico, pasajeros=5, marca=Toyota, modelo=Corolla, uso=Particular, medio=Tarjeta, cuotas=4
- **Dato único requerido:** Ninguno obligatorio; se recomienda placa única.
- **Pasos:**
  1. En el Dashboard pulsar `#op-cotizar`.
  2. Completar `#placa`, `#dni`=45879632, `#nombre`="Ana Prueba", elegir `.plan[data-plan="Clasico"]` y pulsar `#sig1`.
  3. En `#p2` elegir `#pasajeros`=5, `#marca`=Toyota, `#modelo`=Corolla, `#uso`=Particular y pulsar `#sig2`.
  4. En `#p3` elegir `#medio`=Tarjeta, verificar que `#cuotas` se habilita, elegir `#cuotas`=4 y pulsar `#fin`.
- **Resultado esperado:**
  - `#res` visible con `#detalle`: ID de 6 dígitos, Estado=Cotizada, Nº de póliza="—", Plan="Clásico · S/ 960 anual", Forma de pago="Tarjeta · 4 cuotas sin intereses".
  - `#continuar-emision` e `#ir-ventas` visibles.

### CP-03-API-CONTADO · Cotizar seguro vehicular al contado
- **Flujo:** Cotizar
- **Medio de pago:** Contado
- **Capa:** API
- **Pareja:** CP-03-WEB-CONTADO
- **Derivado:** sí
- **TC de origen:** TC-017, TC-034, TC-029, TC-016
- **Riesgo:** I=5, P=3, score=15
- **Precondiciones:** Servidor activo.
- **Datos:** usuario=ENV:USUARIO, clave=ENV:CLAVE, placa=ÚNICA_POR_EJECUCIÓN; datos como CP-03-WEB-CONTADO
- **Dato único requerido:** Ninguno obligatorio; se recomienda placa única.
- **Autenticación:** Cookie `sid` obtenida con POST `/api/login` `{"usuario":"<USUARIO>","clave":"<CLAVE>"}`.
- **Pasos:**
  1. Autenticarse.
  2. Crear cotización.
  3. Consultar la cotización creada (GET `/api/cotizaciones/<id>`).
- **Petición:** `POST /api/cotizaciones` cuerpo `{"placa":"<PLACA>","dni":"45879632","nombre":"Ana Prueba","plan":"Clasico","marca":"Toyota","modelo":"Corolla","uso":"Particular","pasajeros":5,"medioPago":"Contado"}`
- **Respuesta esperada:**
  - POST: 201 con `id` (6 dígitos numéricos), `estado`="Cotizada", `poliza`=null, `plan`="Clasico", `prima`=960, `placa`=<PLACA> en mayúsculas, `contratante`="Ana Prueba", `dni`="45879632", `marca`="Toyota", `modelo`="Corolla", `uso`="Particular", `pasajeros`=5, `medioPago`="Contado", `cuotas`=null.
  - GET: 200 con los mismos valores.
- **Resultado esperado:** La cotización queda creada y consultable con los valores anteriores.

### CP-03-API-TARJETA · Cotizar seguro vehicular con tarjeta en cuotas
- **Flujo:** Cotizar
- **Medio de pago:** Tarjeta
- **Capa:** API
- **Pareja:** CP-03-WEB-TARJETA
- **Derivado:** sí
- **TC de origen:** TC-017, TC-034, TC-030, TC-031, TC-032, TC-016
- **Riesgo:** I=5, P=3, score=15
- **Precondiciones:** Servidor activo.
- **Datos:** usuario=ENV:USUARIO, clave=ENV:CLAVE, placa=ÚNICA_POR_EJECUCIÓN; datos como CP-03-WEB-TARJETA, cuotas=4
- **Dato único requerido:** Ninguno obligatorio; se recomienda placa única.
- **Autenticación:** Cookie `sid` obtenida con POST `/api/login`.
- **Pasos:**
  1. Autenticarse.
  2. Crear cotización.
  3. Consultar la cotización creada.
- **Petición:** `POST /api/cotizaciones` cuerpo `{"placa":"<PLACA>","dni":"45879632","nombre":"Ana Prueba","plan":"Clasico","marca":"Toyota","modelo":"Corolla","uso":"Particular","pasajeros":5,"medioPago":"Tarjeta","cuotas":4}`
- **Respuesta esperada:**
  - POST: 201 con `id` de 6 dígitos, `estado`="Cotizada", `poliza`=null, `prima`=960, `medioPago`="Tarjeta", `cuotas`=4.
  - GET `/api/cotizaciones/<id>`: 200 con los mismos valores.
- **Resultado esperado:** Cotización creada con 4 cuotas y consultable.

### CP-04-WEB · Consultar cotizaciones en la bandeja de ventas
- **Flujo:** Consultar en la bandeja de ventas
- **Medio de pago:** N/A (la Bandeja no muestra ni procesa medio de pago)
- **Capa:** WEB
- **Pareja:** CP-04-API
- **Derivado:** no
- **TC de origen:** TC-010, TC-011, TC-015, TC-036
- **Riesgo:** I=3, P=4, score=12
- **Precondiciones:** Corredor con sesión iniciada. Existen dos cotizaciones creadas como fixture de datos en este orden: A (primero) emitida (medio Contado) y B (después) en estado Cotizada, con placas únicas distintas.
- **Datos:** usuario=ENV:USUARIO, clave=ENV:CLAVE, placaA=ÚNICA_POR_EJECUCIÓN, placaB=ÚNICA_POR_EJECUCIÓN (distinta de placaA)
- **Dato único requerido:** Dos placas nuevas en cada ejecución (A queda Emitida y bloquea su placa)
- **Pasos:**
  1. Abrir `/ventas` desde el Dashboard (`#op-venta`).
  2. Revisar los encabezados de `table thead`.
  3. Localizar las filas `tr[data-id="<ID_A>"]` y `tr[data-id="<ID_B>"]` y leer sus celdas `td[data-label=...]` y su posición relativa.
- **Resultado esperado:**
  - Encabezados en orden: ID, Contratante, Marca, Placa, Estado, Nº de póliza, Acción.
  - Fila B: Estado "Cotizada", Nº de póliza "—", con botón `button[data-emitir="<ID_B>"]` (EMITIR).
  - Fila A: Estado "Emitida", Nº de póliza con formato `POL-\d{8}`, sin botón EMITIR.
  - La fila B aparece antes (más arriba) que la fila A (orden descendente por creación).
  - No se debe asumir que son las dos primeras filas ni la página total; solo el orden relativo.

### CP-04-API · Consultar cotizaciones en la bandeja de ventas
- **Flujo:** Consultar en la bandeja de ventas
- **Medio de pago:** N/A
- **Capa:** API
- **Pareja:** CP-04-WEB
- **Derivado:** sí
- **TC de origen:** TC-010, TC-011, TC-015, TC-036
- **Riesgo:** I=3, P=4, score=12
- **Precondiciones:** Servidor activo. En el mismo caso se crean A (cotización + emisión al contado) y luego B (solo cotización) con placas únicas, y se registran sus `id`.
- **Datos:** usuario=ENV:USUARIO, clave=ENV:CLAVE, placaA, placaB únicas (datos de cotización y emisión como CP-02-API-CONTADO)
- **Dato único requerido:** Dos placas nuevas en cada ejecución
- **Autenticación:** Cookie `sid` obtenida con POST `/api/login`.
- **Pasos:**
  1. Autenticarse.
  2. Preparar A (POST `/api/cotizaciones` y POST `/api/cotizaciones/<idA>/emitir` Contado) y B (POST `/api/cotizaciones`).
  3. Consultar la lista (GET `/api/cotizaciones?page=1`).
- **Petición:** `GET /api/cotizaciones?page=1`
- **Respuesta esperada:**
  - 200 con `items` (máximo 10), `page`=1, `totalPages`>=1, `total`>=2.
  - Cada item tiene `id`, `contratante`, `marca`, `placa`, `estado`, `poliza`.
  - Item B: `estado`="Cotizada", `poliza`=null. Item A: `estado`="Emitida", `poliza` con formato `POL-\d{8}`.
  - Si ambos figuran en la página 1, B aparece antes que A. Como solo es seguro asumir B en la página 1 (es la más reciente salvo ejecución concurrente), validar el orden descendente comprobando que B precede a A; si A no está en la página 1, recorrer `page` hasta `totalPages` para localizarlo.
- **Resultado esperado:** La Bandeja lista ambas cotizaciones con estado y Nº de póliza correctos, la más reciente primero.

## Descartados
| TC | Motivo |
|---|---|
| TC-001 | Login es precondición de todos los casos, no un flujo propio |
| TC-002, TC-003, TC-004, TC-007 | Negativos / seguridad (login) |
| TC-005 | Validación puntual de UI (enmascarado); no es flujo de negocio |
| TC-006, TC-067 | Negativo / seguridad (acceso sin sesión, IDOR) |
| TC-008, TC-009 | Dashboard y navegación; cierre de sesión. Fuera de alcance (Dashboard solo se usa como acceso en CP-03) |
| TC-012, TC-013, TC-014 | BVA de paginación |
| TC-016 | Navegación Dashboard/Bandeja; absorbido como paso de CP-03 (no es caso propio) |
| TC-018 a TC-023 | BVA / validación de placa y DNI |
| TC-024 | Validación puntual de planes y precios fijos; sin resultado de negocio propio |
| TC-025, TC-028 | Negativos (plan o marca faltante) |
| TC-026, TC-033 | BVA de listbox pasajeros y cuotas |
| TC-027 | Variante del flujo Cotizar (solo cambia la placa); equivalente a CP-03 |
| TC-030, TC-031, TC-032 | BVA de cuotas; unificados en CP-03 Tarjeta con cuotas=4 (equivalentes en datos) |
| TC-035 | Estocástico (20 cotizaciones, unicidad aleatoria) y no cubre un flujo; no determinista |
| TC-038, TC-039, TC-040 | Negativos de placa duplicada (bloqueo) |
| TC-041, TC-042, TC-066 | Negativos / doble envío; condiciones de carrera |
| TC-044 a TC-051 | BVA y validación de datos del contratante |
| TC-054 | Variante de CP-02 (solo comprueba unicidad del Nº con dos pólizas); cubierto por la unicidad aleatoria en CP-01/CP-02 |
| TC-056, TC-057 | Cambio de medio de pago en emisión: flujo equivalente a CP-01/CP-02 con otros datos de entrada; ver Hallazgos |
| TC-059 | Verificación de seguridad (datos de tarjeta no visibles); parcialmente cubierta como aserción en CP-01 |
| TC-060, TC-061, TC-062 | Validación de tarjeta (BVA) |
| TC-063, TC-065 | Negativos (tarjeta rechazada, rechazos consecutivos) |
| TC-064 | Reintento aprobado tras rechazo: el cierre es idéntico a CP-01; requiere un rechazo previo (negativo) como preparación |
| TC-068, TC-069 | Seguridad (manipulación de precio, XSS) |
| TC-070 | Smoke de compatibilidad Chrome; no es flujo de negocio propio, y el recorrido ya queda cubierto por los casos WEB |

## Hallazgos
1. **Casos web con preparación por API.** Los casos CP-01-WEB y CP-02-WEB y CP-04-WEB necesitan una cotización previa. Para no hacer cada caso web demasiado largo ni dependiente del caso CP-03, se propone crearla como fixture de datos por API (no se verifica en el caso). Si el aprobador exige pureza total de capa, habría que recorrer Cotizar por pantalla dentro de cada caso (más lento y acoplado).
2. **Discrepancia matriz vs. material previo.** La matriz tiene 70 casos (TC-001 a TC-070), pero `resultados_qa/` tiene evidencias hasta TC-081 (TC-071 a TC-081 corresponden a hallazgos posteriores: FIND-01 a FIND-07). Esos casos extra no están en la matriz revisada y no se priorizaron.
3. **Dependencia del reloj en tarjeta.** `validarTarjeta` compara el vencimiento con la fecha actual. El dato `12/28` de la matriz fallará a partir de dic. 2028. Se usa `12/99` para ser estable.
4. **Tarjeta aprobada.** El código aprueba `4111111111111111` y `5555555555554444` (S-01 sigue sin confirmar por el PO). Se usa solo la primera.
5. **Medio de pago no aplicable a la Bandeja.** La Bandeja no muestra ni procesa medio de pago, por eso CP-04 es un solo par WEB/API (la regla de un caso por medio no aplica).
6. **Cambio de medio de pago en emisión (TC-056, TC-057).** Es un happy path propio de la regla de herencia (RF-15), pero se trató como variante del flujo de emisión. Si el aprobador lo quiere como flujo independiente, se añadirían cuatro casos (Tarjeta→Contado y Contado→Tarjeta, WEB y API).
7. **Placa única y persistencia.** Cada emisión exitosa bloquea su placa para siempre en `data.json`; sin `TEST_MODE=1` no hay reinicio. El automatizador debe generar placas únicas de 6 caracteres `[A-Z0-9]` (riesgo de colisión bajo, pero no nulo).
8. **Bandeja y ejecución concurrente.** Hay un único corredor y una Bandeja compartida; por eso CP-04 comprueba solo el orden relativo de dos filas y se recomienda ejecutar en serie. No hay flujo crítico faltante en el sistema; no existe pantalla de detalle de póliza ni descarga de documento.
9. **Login con bloqueo.** El servidor bloquea el usuario 60 s tras 5 fallos (supuesto FIND-06). Los casos priorizados solo usan login válido, que reinicia el contador; no se ven afectados.

Lista lista para revisión. Cuando la apruebes, díselo al asistente en el chat y se invocará a `qa-automatizador-playwright-v1`.
