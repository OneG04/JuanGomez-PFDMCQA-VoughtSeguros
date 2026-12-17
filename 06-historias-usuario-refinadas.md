# Historias de Usuario refinadas — Portal Corredor Vought Seguros (v2)

> Base: `02-historias-usuario-base.md` + `03-auditoria-fase1.md` + respuestas del PO. Requerimientos de referencia: `05-requerimientos-ajustados.md`.
> HU-11 se divide en **11a, 11b, 11c** (criterio Small de INVEST). Se agregan **HU-12** (cierre de sesión) y **HU-13** (paginación y orden). Actor: **Corredor de seguros**. `[SUPUESTO]` = pendiente de confirmar.

---

## HU-01: Iniciar sesión — RF-01, RF-02, RNF-01, RNF-04
**Como** corredor **quiero** iniciar sesión con usuario y contraseña **para** acceder al sistema de ventas.

**Criterios**
- AC-01.1 Dadas credenciales válidas, entro al Dashboard.
- AC-01.2 Con usuario o contraseña incorrectos veo un mensaje **genérico** ("Usuario o contraseña incorrectos") idéntico en ambos casos, y permanezco en Login.
- AC-01.3 Con campos vacíos no se envía y se indica que son obligatorios.
- AC-01.4 La contraseña se muestra enmascarada.
- AC-01.5 Sin sesión, abrir por URL cualquier pantalla interna me redirige al Login.
- AC-01.6 `[SUPUESTO]` Tras 5 intentos fallidos consecutivos del mismo usuario, el acceso se bloquea 60 s (incluso con la clave correcta) y veo "Demasiados intentos fallidos. Espere un momento e intente nuevamente."; un acceso exitoso reinicia el contador.
- AC-01.7 Si falla la conexión, veo un mensaje claro y puedo reintentar sin recargar.

## HU-02: Ver el Dashboard — RF-03
**Como** corredor **quiero** un Dashboard al ingresar **para** acceder rápido a las opciones de venta.
- AC-02.1 Muestra las opciones Venta vehicular y Nueva cotización.
- AC-02.2 Cada opción me lleva a su pantalla.
- AC-02.3 Muestra la opción de cerrar sesión (HU-12).

## HU-03: Ver la Bandeja de Venta vehicular — RF-04, RF-05, RF-06, RF-08
**Como** corredor **quiero** ver mis cotizaciones y su estado **para** hacer seguimiento a mis ventas.
- AC-03.1 Columnas: ID, contratante, marca, placa, estado, Nº de póliza, acción.
- AC-03.2 Estados posibles: Cotizada, Emitida, Rechazada.
- AC-03.3 Nº de póliza `—` en Cotizada y Rechazada; el número en Emitida.
- AC-03.4 EMITIR visible en Cotizada y Rechazada; oculto en Emitida.
- AC-03.5 Sin cotizaciones se muestra un mensaje de lista vacía.
- AC-03.6 Solo veo las cotizaciones del corredor autenticado.
- AC-03.7 En pantallas angostas (≤ 640 px) la Bandeja se muestra en tarjetas, sin scroll horizontal.

## HU-04: Iniciar una nueva cotización — RF-07
**Como** corredor **quiero** un botón Nueva cotización en el Dashboard y en la Bandeja **para** iniciar rápido.
- AC-04.1 El botón aparece en ambas pantallas.
- AC-04.2 Ambos llevan al Paso 1 con el formulario vacío (mismo flujo).

## HU-05: Cotizar – Paso 1 (contratante y plan) — RF-09, RN-05, RN-08, RN-11
**Como** corredor **quiero** ingresar placa, DNI y nombre del contratante y elegir un plan **para** comenzar la cotización.
- AC-05.1 Placa, DNI, nombre y plan son obligatorios; si falta uno, no avanzo y se indica cuál.
- AC-05.2 Placa: 6 caracteres alfanuméricos, sin símbolos (`ABC12`, `ABC1234`, `ABC-12` se rechazan).
- AC-05.3 DNI: 8 dígitos numéricos (`4587963`, `458796321`, `4587963A` se rechazan).
- AC-05.4 Cada plan muestra beneficios y **prima anual**: Básico S/ 480, Clásico S/ 960, Premium S/ 1,800; no modificables.
- AC-05.5 Al continuar paso al Paso 2.
- AC-05.6 Los planes se pueden elegir con mouse y con teclado (Enter o Espacio), y exponen su estado a lectores de pantalla.

## HU-06: Cotizar – Paso 2 (datos del vehículo) — RF-10, RN-07
**Como** corredor **quiero** registrar los datos del vehículo **para** completar la cotización.
- AC-06.1 La placa aparece precargada y es editable; la editada prevalece y se valida con RN-08.
- AC-06.2 Marca, modelo (dependiente de la marca `[SUPUESTO]`), uso y pasajeros son obligatorios.
- AC-06.3 Pasajeros se elige en un **listbox de 1 a 8**.
- AC-06.4 Puedo volver al Paso 1 sin perder lo ingresado.

## HU-07: Cotizar – Paso 3 (forma de pago) — RF-11, RN-04
**Como** corredor **quiero** elegir la forma de pago **para** que el cliente sepa cómo pagará.
- AC-07.1 Elijo contado o tarjeta.
- AC-07.2 Con tarjeta se habilita un **listbox de cuotas 0 a 10**; 0 y 1 = pago directo; 2–10 = cuotas sin intereses.
- AC-07.3 Con contado, el listbox de cuotas queda deshabilitado.
- AC-07.4 Al finalizar se crea la cotización (HU-08).

## HU-08: Ver el resumen de la cotización — RF-12, RF-13
**Como** corredor **quiero** ver un resumen **para** revisarla antes de decidir cómo continuar.
- AC-08.1 Muestra la información de los 3 pasos y la prima del plan.
- AC-08.2 La cotización tiene un **ID de 6 dígitos numéricos, aleatorio y único**, y estado Cotizada.
- AC-08.3 Ofrece Continuar a emisión e Ir a Venta vehicular.
- AC-08.4 Continuar a emisión aplica la misma validación de placa que EMITIR (HU-09).

## HU-09: Emitir desde la Bandeja — RF-08, RN-01, RN-02, RN-03, RN-06, RN-07
**Como** corredor **quiero** emitir una cotización desde la Bandeja **para** convertirla en póliza cuando el cliente confirme.
- AC-09.1 Cotizada o Rechazada con placa sin póliza emitida: EMITIR abre el Paso 1 de emisión.
- AC-09.2 Si la placa ya tiene una cotización Emitida, al hacer clic veo **"La placa ya ha sido emitida"** y la cotización conserva su estado.
- AC-09.3 Las cotizaciones hermanas (misma placa) de una emitida siguen Cotizadas pero no pueden emitirse.
- AC-09.4 Una Emitida no muestra EMITIR y no puede reemitirse por URL, Atrás ni doble clic.
- AC-09.5 La comparación de placa ignora mayúsculas/minúsculas y espacios laterales.
- AC-09.6 Un intento de emisión bloqueado no modifica ningún dato de la cotización (placa, estado ni medio de pago).

## HU-10: Emisión – Paso 1 (datos del contratante) — RF-14, RN-09, RN-11
**Como** corredor **quiero** completar la información del contratante **para** registrar los datos de la póliza.
- AC-10.1 Campos **todos obligatorios**: DNI (8 dígitos), Número (9 dígitos `[SUPUESTO]`), Nombre, Apellidos, Edad.
- AC-10.2 Edad válida: 19 a 69; 17, 18, 70 y 71 se rechazan `[SUPUESTO: 18 y 70]`; decimales, negativos y texto se rechazan.
- AC-10.3 DNI y nombre llegan precargados desde la cotización.
- AC-10.4 La placa se muestra editable; la vigente aquí es la oficial (RN-07).
- AC-10.5 Al continuar paso a la selección del medio de pago.
- AC-10.6 `[SUPUESTO]` La edad se escribe solo con dígitos, sin ceros a la izquierda (`0035`, `035`, `+35` se rechazan); los textos no admiten caracteres de control.
- AC-10.7 Enter en un campo avanza al siguiente paso, igual que el botón Continuar.

## HU-11a: Emisión – Pago al contado — RF-15, RF-16, RF-20
**Como** corredor **quiero** emitir al contado **para** obtener el número de póliza.
- AC-11a.1 El medio de pago llega **heredado** de la cotización y puedo cambiarlo.
- AC-11a.2 Con contado, la emisión termina, el estado pasa a **Emitida de inmediato** y se muestra el Nº de póliza único.
- AC-11a.3 Dos emisiones nunca comparten Nº de póliza.
- AC-11a.4 Si se corta la conexión al emitir, veo un mensaje claro y puedo reintentar; si la emisión sí llegó al servidor, se me muestra la póliza emitida.

## HU-11b: Emisión – Tarjeta aprobada — RF-15, RF-17, RF-18, RF-24, RNF-02
**Como** corredor **quiero** pagar con tarjeta **para** obtener la póliza.
- AC-11b.1 Se piden número (16 dígitos), titular, vencimiento (MM/AA no vencido) y CVV (3 dígitos); si es inválido no se envía.
- AC-11b.2 Con las cuotas confirmadas (0–10) y tarjeta aprobada, el estado pasa a Emitida y se muestra el Nº de póliza.
- AC-11b.3 Tras el envío, el número completo y el CVV no se muestran ni se guardan en ningún lugar.

## HU-11c: Emisión – Tarjeta rechazada y reintento — RF-19, RF-24, RNF-04
**Como** corredor **quiero** saber que la tarjeta fue rechazada y poder reintentar **para** concretar la venta.
- AC-11c.1 Con tarjeta rechazada el estado pasa a Rechazada, el Nº de póliza queda `—` y EMITIR sigue visible.
- AC-11c.2 Veo un mensaje comprensible, sin detalles técnicos.
- AC-11c.3 Puedo reintentar **sin límite**; al aprobarse pasa a Emitida con Nº de póliza único y el mismo ID de cotización.

## HU-12 [NUEVO]: Cerrar sesión — RF-21
**Como** corredor **quiero** cerrar mi sesión **para** proteger los datos de mis clientes.
- AC-12.1 Hay una opción Cerrar sesión en todas las pantallas internas.
- AC-12.2 Al cerrar, voy al Login y Atrás no muestra pantallas internas.
- AC-12.3 No hay expiración de sesión por inactividad.

## HU-13 [NUEVO]: Ordenar y paginar la Bandeja — RF-22, RF-23
**Como** corredor **quiero** ver mis cotizaciones recientes primero y por páginas **para** encontrarlas rápido.
- AC-13.1 Orden por fecha de creación descendente.
- AC-13.2 Páginas de 10: con 9 o 10 cotizaciones hay una sola página; con 11, dos (10 + 1).
- AC-13.3 La navegación de páginas conserva el orden.
