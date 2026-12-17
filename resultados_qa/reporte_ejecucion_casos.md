# Reporte de ejecución de casos — Portal Corredor Vought Seguros

## 1. Resumen ejecutivo de ejecución
- **Fecha:** 2026-12-09
- **Entorno:** sistema de pruebas local `sistema/` (Node v24.16.0) en http://localhost:3055 · navegador integrado Chrome para los casos de interfaz · pago con tarjeta simulado.
- **Total ejecutado:** 81 casos (54 por API/HTTP y 27 por interfaz).
- **PASSED:** 81 · **FAILED:** 0 · **BLOCKED:** 0 · **SKIPPED:** 0 → **100.0% de éxito**.
- **Por prioridad RBT:** P1: 19/19 · P2: 58/58 · P3: 2/2 · P4: 2/2.
- **Tiempo acumulado de ejecución:** 41.0 s.

### Dictamen: **GO condicionado**
Cumple los criterios definidos en la Fase 3: 19/19 casos P1 aprobados, 0 defectos abiertos y 58/58 en P2. Se recomienda el GO **solo para el sistema de pruebas**, con estas condiciones:
1. **S-01:** el criterio de aprobación/rechazo de tarjeta es un supuesto; el PO debe confirmar el conjunto definitivo.
2. **S-02:** edad 18 y 70 se ejecutaron como rechazadas por interpretación literal; confirmar con el PO.
3. FIND-05 y FIND-06: el PO debe confirmar los formatos de edad/nombre y la política de bloqueo de login (5 intentos y 60 s son un supuesto).
4. Los resultados reflejan un sistema construido a partir de los mismos requerimientos que originaron los casos: el 100% de éxito demuestra coherencia con el requerimiento, no ausencia de defectos en un sistema independiente.

### Hallazgos de la exploración (SBTM) y correcciones
| ID | Sev. | Hallazgo | Estado |
|---|---|---|---|
| FIND-01 | Alta | Un corte de red dejaba el botón bloqueado sin mensaje y la póliza emitida no se mostraba | **Corregido** · verificado con TC-073 y TC-074 |
| FIND-02 | Media | Una emisión bloqueada por placa duplicada cambiaba la placa de la cotización | **Corregido** · verificado con TC-071 |
| FIND-03 | Media | Los planes no se podían elegir con teclado | **Corregido** · verificado con TC-072 |
| FIND-04 | Baja | Enter no avanza pasos; la Bandeja desborda a 500 px | **Corregido** · verificado con TC-080 y TC-081 |
| FIND-05 | Baja | Edad "0035" y nombre con NUL se aceptan | **Corregido** [SUPUESTO: solo dígitos sin ceros a la izquierda; sin caracteres de control] · verificado con TC-079 |
| FIND-06 | Media | Sin límite de intentos de login | **Corregido** [SUPUESTO: 5 intentos, bloqueo de 60 s] · verificado con TC-075, TC-076 y TC-078 |
| FIND-07 | Media | POST /api/test/reset abierto a cualquier sesión | **Corregido** (solo existe con TEST_MODE=1) · verificado con TC-077 |

Detalle en resultados_qa/exploratorias/SBTM-001 a SBTM-003.

### Cobertura y limitaciones (no ejecutado / no verificable)
- **IDOR entre corredores:** el sistema de pruebas tiene un solo corredor; solo se verificó que IDs ajenos o inexistentes responden 404 (TC-067).
- **Concurrencia entre corredores:** fuera de alcance. La concurrencia del mismo corredor (doble envío paralelo) sí se verificó (TC-066).
- **Chrome "versión actual" (TC-070):** se ejecutó en el Chrome integrado; no se certificó que sea la última versión pública.
- **Pérdida de red, zoom y teclado:** cubiertos después en las sesiones exploratorias SBTM (resultados_qa/exploratorias/), que encontraron 7 hallazgos: 1 de severidad Alta, 4 Media y 2 Baja. **Los 7 hallazgos (FIND-01 a FIND-07) se corrigieron y reverificaron (TC-071 a TC-081); no queda ninguno abierto.**
- **Capturas de pantalla:** las evidencias son datos HTTP/DOM, no imágenes.

## 2. Resultados por caso
| ID | Título | Prioridad | Estado | Resultado esperado | Resultado obtenido | Ruta de evidencia |
|---|---|---|---|---|---|---|
| TC-001 | Iniciar sesión con credenciales válidas | P2 | PASSED | Se muestra el Dashboard | login HTTP 200; GET /dashboard con sesión HTTP 200 | `resultados_qa/evidencias/TC-001/` |
| TC-002 | Rechazar contraseña incorrecta | P2 | PASSED | Permanece en Login; mensaje genérico | HTTP 401; mensaje: "Usuario o contraseña incorrectos" | `resultados_qa/evidencias/TC-002/` |
| TC-003 | Mismo mensaje con usuario inexistente | P2 | PASSED | Mensaje idéntico al de contraseña incorrecta | HTTP 401; "Usuario o contraseña incorrectos" vs "Usuario o contraseña incorrectos" | `resultados_qa/evidencias/TC-003/` |
| TC-004 | Campos vacíos en Login | P2 | PASSED | No ingresa; indica campos obligatorios | mensaje: "Ingrese su usuario y contraseña (campos obligatorios)"; ruta: /login; peticiones al servidor: 0 | `resultados_qa/evidencias/TC-004/` |
| TC-005 | Contraseña enmascarada | P2 | PASSED | Se ve como puntos/asteriscos | input#clave type="password"; el valor escrito (11 caracteres) no se muestra como texto | `resultados_qa/evidencias/TC-005/` |
| TC-006 | Acceso a pantallas por URL sin sesión | P2 | PASSED | Redirige a Login | /dashboard→302 /login \| /ventas→302 /login \| /cotizar→302 /login \| /emitir/123456→302 /login | `resultados_qa/evidencias/TC-006/` |
| TC-007 | Inyección SQL en usuario | P2 | PASSED | No ingresa; mensaje genérico; sin error técnico | HTTP 401; "Usuario o contraseña incorrectos" | `resultados_qa/evidencias/TC-007/` |
| TC-008 | Opciones del Dashboard navegan | P4 | PASSED | Bandeja y Paso 1 respectivamente | Venta vehicular: visible=true, va a /ventas; Nueva cotización: visible=true, va a /cotizar | `resultados_qa/evidencias/TC-008/` |
| TC-009 | Cerrar sesión y probar Atrás | P2 | PASSED | Login; Atrás no muestra pantallas internas | tras Cerrar sesión: /login; tras Atrás: /login; encabezado interno visible: false; GET /api/cotizaciones HTTP 401 | `resultados_qa/evidencias/TC-009/` |
| TC-010 | Columnas y Nº de póliza por estado | P2 | PASSED | 7 columnas; póliza "—" en Cotizada/Rechazada, número en Emitida | columnas: ID \| Contratante \| Marca \| Placa \| Estado \| Nº de póliza \| Acción; póliza Emitida=POL-02999865, Cotizada=—, Rechazada=— | `resultados_qa/evidencias/TC-010/` |
| TC-011 | Orden descendente por fecha de creación | P2 | PASSED | Cot-3, Cot-2, Cot-1 | orden devuelto: 055762, 169493, 350483 (creadas: 350483, 169493, 055762) | `resultados_qa/evidencias/TC-011/` |
| TC-012 | Paginación con 9 cotizaciones | P2 | PASSED | 9 filas; 1 sola página | pág.1: 9 filas; totalPages=1 | `resultados_qa/evidencias/TC-012/` |
| TC-013 | Paginación con 10 cotizaciones | P2 | PASSED | 10 filas; 1 sola página | pág.1: 10 filas; totalPages=1 | `resultados_qa/evidencias/TC-013/` |
| TC-014 | Paginación con 11 cotizaciones | P2 | PASSED | Pág.1: 10; pág.2: 1 | pág.1: 10 filas; totalPages=2; pág.2: 1 fila(s) | `resultados_qa/evidencias/TC-014/` |
| TC-015 | EMITIR según estado | P2 | PASSED | Visible en Cotizada y Rechazada; oculto en Emitida | EMITIR visible → Cotizada: true; Rechazada: true; Emitida: false | `resultados_qa/evidencias/TC-015/` |
| TC-016 | Nueva cotización desde Dashboard y Bandeja | P4 | PASSED | Ambos llevan al Paso 1 vacío | Bandeja (href /cotizar) → /cotizar, formulario vacío: true; Dashboard (href /cotizar) → /cotizar, formulario vacío: true | `resultados_qa/evidencias/TC-016/` |
| TC-017 | Paso 1 completo y cotización creada | P2 | PASSED | HTTP 201, Cotizada, prima 960 | HTTP 201; estado Cotizada; prima 960; id 177600 | `resultados_qa/evidencias/TC-017/` |
| TC-018 | Placa de 5 caracteres | P2 | PASSED | Rechaza placa | HTTP 400; "La placa debe tener 6 caracteres entre letras y números, sin símbolos" | `resultados_qa/evidencias/TC-018/` |
| TC-019 | Placa de 7 caracteres | P2 | PASSED | Rechaza placa | HTTP 400; "La placa debe tener 6 caracteres entre letras y números, sin símbolos" | `resultados_qa/evidencias/TC-019/` |
| TC-020 | Placa con carácter especial | P2 | PASSED | Rechaza placa | HTTP 400; "La placa debe tener 6 caracteres entre letras y números, sin símbolos" | `resultados_qa/evidencias/TC-020/` |
| TC-021 | DNI de 7 dígitos | P2 | PASSED | Rechaza DNI | HTTP 400; "El DNI debe tener 8 dígitos numéricos" | `resultados_qa/evidencias/TC-021/` |
| TC-022 | DNI de 9 dígitos | P2 | PASSED | Rechaza DNI | HTTP 400; "El DNI debe tener 8 dígitos numéricos" | `resultados_qa/evidencias/TC-022/` |
| TC-023 | DNI con letra | P2 | PASSED | Rechaza DNI | HTTP 400; "El DNI debe tener 8 dígitos numéricos" | `resultados_qa/evidencias/TC-023/` |
| TC-024 | Planes y precios fijos | P2 | PASSED | Básico 480 / Clásico 960 / Premium 1800 con beneficios | primas 480/960/1800; beneficios Premium: 4 | `resultados_qa/evidencias/TC-024/` |
| TC-025 | Avanzar sin plan | P2 | PASSED | No avanza; pide elegir plan | mensaje: "Seleccione un plan"; sigue en Paso 1: true | `resultados_qa/evidencias/TC-025/` |
| TC-026 | Listbox de pasajeros 1–8 | P2 | PASSED | Solo 1 a 8; sin 0 ni 9 | opciones del listbox: 1,2,3,4,5,6,7,8 (sin 0 ni 9) | `resultados_qa/evidencias/TC-026/` |
| TC-027 | Editar placa en Paso 2 | P2 | PASSED | La Bandeja muestra la placa editada | placa precargada en Paso 2: UI1234; placa editada: XYZ789; Bandeja muestra: XYZ789 (id 629405) | `resultados_qa/evidencias/TC-027/` |
| TC-028 | Paso 2 sin marca/modelo | P2 | PASSED | No avanza | mensaje: "Complete marca, modelo, uso y número de pasajeros"; sigue en Paso 2: true | `resultados_qa/evidencias/TC-028/` |
| TC-029 | Cotización al contado | P2 | PASSED | Cotización creada (HTTP 201) | HTTP 201; medio Contado; cuotas null | `resultados_qa/evidencias/TC-029/` |
| TC-030 | Tarjeta con 0 cuotas | P2 | PASSED | Cotización creada (HTTP 201) | HTTP 201; medio Tarjeta; cuotas 0 | `resultados_qa/evidencias/TC-030/` |
| TC-031 | Tarjeta con 1 cuota | P2 | PASSED | Cotización creada (HTTP 201) | HTTP 201; medio Tarjeta; cuotas 1 | `resultados_qa/evidencias/TC-031/` |
| TC-032 | Tarjeta con 10 cuotas | P2 | PASSED | Cotización creada (HTTP 201) | HTTP 201; medio Tarjeta; cuotas 10 | `resultados_qa/evidencias/TC-032/` |
| TC-033 | Listbox de cuotas 0–10 | P2 | PASSED | Opciones 0–10 exclusivamente; deshabilitado sin tarjeta | listbox cuotas: 0,1,2,3,4,5,6,7,8,9,10; deshabilitado sin tarjeta: true; habilitado con Tarjeta: true; 11 ofrecido: false | `resultados_qa/evidencias/TC-033/` |
| TC-034 | Resumen de cotización | P2 | PASSED | Datos de 3 pasos; ID de 6 dígitos; estado Cotizada | resumen: ID de cotización \| 629405 \| Estado \| Cotizada \| Nº de póliza \| — \| Contratante \| Ana Prueba \| DNI \| 45879632 \| Plan \| Premium · S/ 1,800 anual \| Placa \| XYZ789 \| Vehículo \| Kia Rio \| Uso \| Particular \| Pasajeros \| 5 \| Forma de pago \| Tarjeta · 2 cuotas sin intereses | `resultados_qa/evidencias/TC-034/` |
| TC-035 | IDs de cotización únicos de 6 dígitos | P2 | PASSED | 20 IDs distintos de 6 dígitos | 20 únicos; ejemplo: 766278, 973192, 129812, 114308, 695806 | `resultados_qa/evidencias/TC-035/` |
| TC-036 | Ir a Venta vehicular desde el Resumen | P2 | PASSED | Aparece en primera fila, Cotizada, póliza "—" | ruta /ventas; primera fila: 629405 \| Ana Prueba \| Kia \| XYZ789 \| Cotizada \| — \| EMITIR | `resultados_qa/evidencias/TC-036/` |
| TC-037 | EMITIR habilitado con placa sin póliza | P1 | PASSED | validar-emision HTTP 200 | HTTP 200 | `resultados_qa/evidencias/TC-037/` |
| TC-038 | Bloqueo por placa ya emitida | P1 | PASSED | "La placa ya ha sido emitida"; sigue Cotizada | HTTP 409; "La placa ya ha sido emitida"; estado B: Cotizada | `resultados_qa/evidencias/TC-038/` |
| TC-039 | Cotizaciones hermanas siguen Cotizadas y no emisibles | P1 | PASSED | A y C bloqueadas tras emitir B | emitir B 200; A→409 (Cotizada); C→409 (Cotizada) | `resultados_qa/evidencias/TC-039/` |
| TC-040 | Rechazada bloqueada si otra con la placa está Emitida | P1 | PASSED | Bloqueo; sigue Rechazada | A tras rechazo: Rechazada; validar→409 "La placa ya ha sido emitida"; estado final A: Rechazada | `resultados_qa/evidencias/TC-040/` |
| TC-041 | No reemitir una Emitida con Atrás/Adelante | P1 | PASSED | No genera segunda póliza; el Nº no cambia | tras Atrás→/ventas y Adelante→ /emitir: mensaje "Esta cotización ya fue emitida Volver a Venta vehicular"; formulario visible: false; póliza sin cambio: POL-89994872; reenvío por API HTTP 409 | `resultados_qa/evidencias/TC-041/` |
| TC-042 | Doble clic en EMITIR | P1 | PASSED | Se abre una sola emisión; sin duplicados | dos clics seguidos → peticiones validar-emision: 1; botón deshabilitado: true; ruta final: /emitir/369714 | `resultados_qa/evidencias/TC-042/` |
| TC-043 | Emisión Paso 1 completa | P2 | PASSED | Datos aceptados (emisión HTTP 200) | HTTP 200; estado Emitida | `resultados_qa/evidencias/TC-043/` |
| TC-044 | Edad 17 | P2 | PASSED | Rechaza | HTTP 400; La edad debe ser un número entero, mayor de 18 y menor de 70 años (sin ceros a la izquierda) | `resultados_qa/evidencias/TC-044/` |
| TC-045 | Edad 18 [S-02] | P2 | PASSED | Rechaza | HTTP 400; La edad debe ser un número entero, mayor de 18 y menor de 70 años (sin ceros a la izquierda) | `resultados_qa/evidencias/TC-045/` |
| TC-046 | Edad 19 | P2 | PASSED | Acepta | HTTP 200; emitida | `resultados_qa/evidencias/TC-046/` |
| TC-047 | Edad 69 | P2 | PASSED | Acepta | HTTP 200; emitida | `resultados_qa/evidencias/TC-047/` |
| TC-048 | Edad 70 [S-02] | P2 | PASSED | Rechaza | HTTP 400; La edad debe ser un número entero, mayor de 18 y menor de 70 años (sin ceros a la izquierda) | `resultados_qa/evidencias/TC-048/` |
| TC-049 | Edad 71 | P2 | PASSED | Rechaza | HTTP 400; La edad debe ser un número entero, mayor de 18 y menor de 70 años (sin ceros a la izquierda) | `resultados_qa/evidencias/TC-049/` |
| TC-050 | DNI de 7 y de 9 dígitos en emisión | P2 | PASSED | Rechaza ambos | 7 díg.→400; 9 díg.→400 | `resultados_qa/evidencias/TC-050/` |
| TC-051 | Cada campo obligatorio vacío | P2 | PASSED | No emite; señala el campo | dni→400, numero→400, nombre→400, apellidos→400, edad→400 | `resultados_qa/evidencias/TC-051/` |
| TC-052 | Precarga de DNI y nombre en emisión | P2 | PASSED | DNI y nombre precargados | DNI precargado: 45879632; nombre precargado: Ana Prueba | `resultados_qa/evidencias/TC-052/` |
| TC-053 | Emisión al contado → Emitida de inmediato | P2 | PASSED | Estado Emitida; Nº de póliza visible | HTTP 200; estado Emitida; póliza POL-30433835 | `resultados_qa/evidencias/TC-053/` |
| TC-054 | Nº de póliza único | P2 | PASSED | Dos pólizas distintas | POL-54420647 vs POL-09016605 | `resultados_qa/evidencias/TC-054/` |
| TC-055 | Herencia de tarjeta en emisión | P2 | PASSED | Tarjeta preseleccionada con sus cuotas | medio heredado: Tarjeta; cuotas: 2; formulario de tarjeta visible: true | `resultados_qa/evidencias/TC-055/` |
| TC-056 | Cambiar de Tarjeta a Contado | P2 | PASSED | Emitida sin cuotas | HTTP 200; medio Contado; cuotas null | `resultados_qa/evidencias/TC-056/` |
| TC-057 | Cambiar de Contado a Tarjeta | P2 | PASSED | Pide tarjeta y procesa | sin tarjeta→400 (Ingrese los datos de la tarjeta); con tarjeta→200 | `resultados_qa/evidencias/TC-057/` |
| TC-058 | Tarjeta aprobada | P1 | PASSED | Emitida; Nº de póliza visible | HTTP 200; Emitida; POL-48858740 | `resultados_qa/evidencias/TC-058/` |
| TC-059 | Datos de tarjeta no visibles ni guardados | P2 | PASSED | Sin número completo ni CVV en pantalla, Bandeja, API ni almacenamiento | emisión con tarjeta OK; campos vaciados: true; número completo en pantalla final: false, Bandeja: false, API: false, almacenamiento/cookies: false | `resultados_qa/evidencias/TC-059/` |
| TC-060 | Número de tarjeta de 15 dígitos | P1 | PASSED | Rechaza validación; estado sin cambio | HTTP 400; "El número de tarjeta debe tener 16 dígitos"; estado Cotizada | `resultados_qa/evidencias/TC-060/` |
| TC-061 | Tarjeta vencida | P1 | PASSED | Rechaza validación | HTTP 400; "La tarjeta está vencida"; estado Cotizada | `resultados_qa/evidencias/TC-061/` |
| TC-062 | CVV de 2 dígitos | P1 | PASSED | Rechaza validación | HTTP 400; "El CVV debe tener 3 dígitos"; estado Cotizada | `resultados_qa/evidencias/TC-062/` |
| TC-063 | Tarjeta rechazada | P1 | PASSED | Rechazada; póliza —; EMITIR visible | HTTP 402; Rechazada; póliza null; "El pago con tarjeta fue rechazado. Puede reintentar con otra tarjeta." | `resultados_qa/evidencias/TC-063/` |
| TC-064 | Reintento aprobado tras rechazo | P1 | PASSED | Emitida, mismo ID, póliza única | HTTP 200; Emitida; id 357859=357859 | `resultados_qa/evidencias/TC-064/` |
| TC-065 | Rechazos consecutivos sin límite | P1 | PASSED | Cada intento permitido; sigue Rechazada | estados HTTP 402,402,402; estado final Rechazada | `resultados_qa/evidencias/TC-065/` |
| TC-066 | Doble envío simultáneo de pago | P1 | PASSED | Una sola póliza; segundo envío rechazado | HTTP 200,409; cotizaciones con póliza: 1 | `resultados_qa/evidencias/TC-066/` |
| TC-067 | ID de cotización manipulado en URL/API | P2 | PASSED | 404 sin datos ni error 500 | 000001→404, 999999→404, abc→404, ..%2F1→404; emitir 000001→404 | `resultados_qa/evidencias/TC-067/` |
| TC-068 | Manipular precio del plan en la petición | P2 | PASSED | La prima sigue siendo S/ 480 | HTTP 201; prima devuelta 480 | `resultados_qa/evidencias/TC-068/` |
| TC-069 | XSS en nombre | P2 | PASSED | No se ejecuta script; se muestra como texto | nombre guardado como texto; <script> en la tabla: 0; <img> inyectados: 0; onerror ejecutado: false | `resultados_qa/evidencias/TC-069/` |
| TC-070 | Funcionamiento en Chrome | P3 | PASSED | Flujo completo sin errores | flujo completo en Chrome 156.0.8078.129 (navegador integrado, Chromium); póliza POL-89994872. Limitación: no se verificó que sea la última versión pública de Chrome | `resultados_qa/evidencias/TC-070/` |
| TC-071 | Emisión bloqueada por placa no modifica la cotización (FIND-02) | P1 | PASSED | HTTP 409 y la cotización conserva su placa original y estado Cotizada | HTTP 409; "La placa ya ha sido emitida"; placa tras el intento: AAA111; estado: Cotizada | `resultados_qa/evidencias/TC-071/` |
| TC-072 | Elegir plan con teclado (regresión FIND-03) | P2 | PASSED | Enter y Espacio seleccionan el plan; aria-checked se actualiza | Enter selecciona Básico (aria-checked=true); Espacio selecciona Premium (aria-checked=true) y deselecciona Básico; role="radio" | `resultados_qa/evidencias/TC-072/` |
| TC-073 | Corte de red no bloquea la pantalla (regresión FIND-01) | P1 | PASSED | Mensaje comprensible, botón habilitado y reintento posible | emisión sin red: mensaje "No pudimos conectar con el servidor. Revise su conexión e intente nuevamente.", botón deshabilitado=false, excepciones sin manejar=0; al restablecer la red el reintento emite (POL-25914558); login sin red: "No pudimos conectar con el servidor. Revise su conexión e intente nuevamente.", botón deshabilitado=false | `resultados_qa/evidencias/TC-073/` |
| TC-074 | Respuesta perdida tras emitir recupera la póliza (regresión FIND-01) | P1 | PASSED | La pantalla muestra la póliza ya emitida en el servidor | respuesta perdida tras emitir: servidor Emitida POL-43027529; la pantalla muestra "Póliza emitida correctamente (recuperada tras un corte de conexión)" con póliza POL-43027529; botón deshabilitado=false | `resultados_qa/evidencias/TC-074/` |
| TC-075 | Bloqueo temporal de login tras 5 intentos fallidos (FIND-06) | P2 | PASSED | Intentos 1–5: 401; 6.º: 429; otros usuarios no se ven afectados | HTTP intentos 1-6: 401,401,401,401,401,429; mensaje: "Demasiados intentos fallidos. Espere un momento e intente nuevamente."; login válido de otro usuario: 200 | `resultados_qa/evidencias/TC-075/` |
| TC-076 | El bloqueo impide incluso la clave correcta y se levanta solo (FIND-06) | P1 | PASSED | Con 5 fallos: clave correcta → 429 + Retry-After; tras el tiempo → 200; un éxito reinicia el contador | éxito intermedio: 200; tras reinicio y 4 fallos: 200; tras 5 fallos clave correcta: 429 (Retry-After 2s); pasado el bloqueo: 200 | `resultados_qa/evidencias/TC-076/` |
| TC-077 | El endpoint de reinicio no existe fuera de TEST_MODE (FIND-07) | P1 | PASSED | POST /api/test/reset → 404 sin TEST_MODE; los datos no se borran | login 200; cotización creada 201; POST /api/test/reset → 404; cotizaciones tras el intento: 1 | `resultados_qa/evidencias/TC-077/` |
| TC-078 | La pantalla de login muestra el bloqueo temporal (regresión FIND-06) | P2 | PASSED | Intentos 1–5 con mensaje genérico; 6.º con aviso de espera; sin errores técnicos | intentos 1–5: "Usuario o contraseña incorrectos"; intento 6: "Demasiados intentos fallidos. Espere un momento e intente nuevamente."; botón habilitado: true | `resultados_qa/evidencias/TC-078/` |
| TC-079 | Formatos de edad y nombre estrictos (FIND-05) | P2 | PASSED | Edad con ceros a la izquierda/signo y nombres con caracteres de control se rechazan; Unicode válido se acepta | edad "0035"→400; edad "035"→400; edad "+35"→400; edad "3 5"→400; nombre NUL→cotizar 400, emitir 400; nombre LF→cotizar 400, emitir 400; nombre TAB→cotizar 400, emitir 400; nombre Unicode→201; edad "35"→200 | `resultados_qa/evidencias/TC-079/` |
| TC-080 | Enter avanza los pasos (regresión FIND-04) | P2 | PASSED | Enter en un campo ejecuta la acción principal del paso | Enter avanza: Paso 1→2 de cotización: true; Paso 2→3: true; Paso 1→2 de emisión: true | `resultados_qa/evidencias/TC-080/` |
| TC-081 | Sin desborde horizontal a 500 y 375 px (regresión FIND-04) | P3 | PASSED | Bandeja, Cotizar, Dashboard y Login sin scroll horizontal; paginación visible | Sin scroll horizontal a 500 y 375 px en Bandeja (con nombre de 80 caracteres), Cotizar, Dashboard y Login; paginación visible: true | `resultados_qa/evidencias/TC-081/` |

## 3. Defectos encontrados
La corrida final no tiene casos fallidos. Los defectos reales (FIND-01, 02 y 03) y los riesgos FIND-06 y 07 los descubrieron las sesiones exploratorias; se corrigieron y se agregaron como regresión (TC-071 a TC-078). Tras la última corrección (FIND-04 y FIND-05, que cambió servidor y frontend) se reejecutaron **todos** los casos de API e interfaz.

## 4. Observaciones para el PO
- Los mensajes de error fueron verificados por sentido, no por texto literal (S-05).
- El reintento tras un rechazo es ilimitado (TC-065), según lo indicado por el PO.
- La edad 18 y 70 se rechaza según S-02 (TC-045, TC-048).
