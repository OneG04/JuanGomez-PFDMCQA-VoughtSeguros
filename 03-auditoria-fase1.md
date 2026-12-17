# Fase 1 — Auditoría cruzada: Requerimientos (01) vs HU base (02)

Convención: `[PO]` = decisión de negocio pendiente (no se asume). `[NUEVO]` = elemento propuesto que no existe en 01/02 (sin ID oficial hasta que el PO lo apruebe). `[SUPUESTO]` = solo si el usuario decide avanzar sin respuesta.

## 1. Diagnóstico de calidad

- **Nivel de madurez para QA:** Requiere aclaraciones (las HU son ejecutables a nivel de flujo feliz, pero faltan reglas de validación, el criterio de aprobación/rechazo de tarjeta y la herencia de datos cotización → emisión).
- **INVEST:** fallan principalmente **T (Testable)** en HU-03, 06, 10, 11 y **S (Small)** en HU-11 (contado + tarjeta + aprobada + rechazada en una sola HU). HU-01/02/04 son independientes y pequeñas.

### Ambigüedades
| Cita | Problema |
|---|---|
| HU-03 *"se muestran de forma ordenada"* | Sin criterio (¿por fecha, ID, estado? ¿asc/desc?). No existe RF que lo respalde. |
| HU-10 / RF-14 *"completa toda la información del contratante"* | No se enumeran campos, obligatoriedad ni formatos. |
| HU-06 *"Puedo indicar el número de pasajeros"* | Sin rango (¿0? ¿1–N?). |
| RNF-03 *"versión actual de Google Chrome"* | Sin número de versión fijo para la ejecución. |
| RNF-04 *"mensajes claros y comprensibles"* | No medible; falta catálogo de mensajes. |
| HU-01 *"el sistema muestra un error"* | Sin texto ni distinción usuario/contraseña incorrectos. |
| RF-11 *"de 1 a 10 cuotas"* vs HU-07 *"hasta un máximo de 10"* | HU omite el mínimo; ¿1 cuota con tarjeta es válida? |

## 2. Inconsistencias entre 01 y 02

| ID | Sev. | Hallazgo | Dónde |
|---|---|---|---|
| INC-01 | Alta | **Actor único vs. varios corredores.** §2 dice "único usuario"; §8 habla de "varios corredores emitiendo la misma placa". HU-03 dice "*mis* cotizaciones": no se define si cada corredor ve solo las suyas ni si RN-01 aplica entre corredores. | 01 §2/§8 vs HU-03 |
| INC-02 | Alta | **Estado al emitir con contado.** §3 y RF-18/RF-16 → Emitida; HU-11 solo dice "se muestra el número de póliza", sin indicar que el estado pasa a Emitida (solo lo dice para tarjeta aprobada). | RF-16, §3 vs HU-11 |
| INC-03 | Alta | **Reintento tras Rechazada ausente en HU.** RF-19/§3/RF-08: Rechazada conserva EMITIR y permite reintentar. HU-09 solo dice "las cotizaciones muestran EMITIR" y HU-11 no menciona reintento ni que el Nº de póliza queda vacío. | RF-19, RF-08 vs HU-09/11 |
| INC-04 | Alta | **Regla de placa duplicada incompleta en HU-09.** Falta: bloqueo **al clic en EMITIR** (RN-02), cotizaciones hermanas que siguen Cotizadas pero no emisibles (RN-03), mensaje de error, y si la Rechazada con placa ya emitida también se bloquea. Además RF-08 pide EMITIR visible en esos casos: el botón se ve pero la acción se bloquea; nadie lo declara. | RN-01/02/03 vs HU-09 |
| INC-05 | Alta | **Forma de pago duplicada sin regla de herencia.** Paso 3 de cotización (RF-11: contado o tarjeta + cuotas) y paso 2 de emisión (RF-15: contado o tarjeta, **sin cuotas**). No se define si se hereda, si puede cambiarse, ni dónde se eligen/confirman las cuotas al pagar con tarjeta. | RF-11/RN-04 vs RF-15/HU-11 |
| INC-06 | Alta | **Criterio de aprobación/rechazo de tarjeta no definido** (pago "simulado"). Ni 01 ni 02 dicen qué datos/tarjetas de prueba producen aprobada o rechazada → casos de prueba no deterministas. | RF-18/19 vs HU-11 |
| INC-07 | Media | **Datos del contratante duplicados.** Cotización captura DNI y nombre; emisión paso 1 "toda la información del contratante". No se dice si DNI/nombre se precargan ni si son editables, ni qué campos nuevos hay. | RF-09/RF-14 vs HU-05/HU-10 |
| INC-08 | Media | **Placa editable en Paso 2** (RF-10/HU-06): no se define cuál placa prevalece (Paso 1 vs 2) para la Bandeja y para RN-01, ni si se revalida el formato. | RF-10 vs RN-01 |
| INC-09 | Media | **Columna "acción" y Nº de póliza obligatorio.** RF-04 incluye "acción" y RF-06 declara Nº póliza *obligatoria* (vacía en Cotizada/Rechazada). HU-03 omite la acción y solo dice que se muestra cuando está emitida. | RF-04/06 vs HU-03 |
| INC-10 | Media | **RF-02 (acceso solo con sesión) y RNF-01 (contraseña oculta) sin HU/criterio.** Tampoco existe cierre de sesión ni expiración en ningún documento. | RF-02, RNF-01 vs HU-01 |
| INC-11 | Media | **RF-12 "ID único" y RF-20 "Nº de póliza único"** reducidos en HU-08/HU-11 a "queda con un ID"/"se muestra número". Sin formato, sin criterio de unicidad testeable. | RF-12/20 vs HU-08/11 |
| INC-12 | Media | **RNF-02 (no mostrar ni guardar datos de tarjeta) ausente** en HU-11; HU-11 tampoco enumera los 4 campos (número, titular, vencimiento, CVV). | RF-17, RNF-02 vs HU-11 |
| INC-13 | Media | **RN-06 duplica RN-01 en parte y no está en ninguna HU** (re-emitir una cotización Emitida vía URL/atrás del navegador). HU-09 solo oculta el botón. | RN-06 vs HU-09 |
| INC-14 | Baja | **Flujo del diagrama** habla de "Emisión (directo)" desde el Resumen; RF-13/HU-08 dicen "Continuar a emisión". No se aclara si desde el Resumen también aplica el bloqueo RN-02. | Diagrama §1, RF-13 vs HU-08 |
| INC-15 | Baja | **Prioridad "Alta" en todos los RF**: no sirve para priorizar. RNF-03/04 sin HU asociada. | 01 §5/§7 |
| INC-16 | Baja | **Alcance de concurrencia:** §8 excluye solo concurrencia *entre corredores*. Doble clic / dos pestañas del *mismo* corredor no están excluidos ni cubiertos. | 01 §8 |
| INC-17 | Baja | **HU-05 "cada plan muestra beneficios y costo"**: costo = prima anual (RN-05/§4); la HU no indica que es anual ni moneda. | HU-05 vs §4 |

Cobertura RF → HU: RF-01→HU-01 · RF-02→**sin HU** · RF-03→HU-02 · RF-04/05/06/08→HU-03/09 (parcial) · RF-07→HU-04 · RF-09→HU-05 · RF-10→HU-06 · RF-11→HU-07 · RF-12/13→HU-08 · RF-14→HU-10 · RF-15..19→HU-11 · RF-20→**solo implícito**. RN-01..06 → solo parcialmente en HU-09. RNF-01..04 → **sin HU**.

## 3. Escenarios alternativos
| ID | Escenario | Disparador | Comportamiento |
|---|---|---|---|
| ALT-01 | Abandono en Paso 1/2/3 de cotización | Clic en Dashboard/atrás/cierre de pestaña | `[PO]` ¿Se guarda borrador? Según RF-12 la cotización solo se genera al terminar → no debería existir en Bandeja. |
| ALT-02 | Retroceso entre pasos | Botón atrás | `[PO]` ¿Se conservan los datos? |
| ALT-03 | EMITIR con placa ya emitida | Clic en EMITIR en Cotizada/Rechazada | Bloqueo + mensaje (RN-02/03). Texto `[PO]`. |
| ALT-04 | Tarjeta rechazada y reintento | Pago rechazado | Estado Rechazada, EMITIR visible (RF-19). ¿Límite de reintentos? `[PO]` |
| ALT-05 | Reintento exitoso tras Rechazada | Segunda tarjeta aprobada | Pasa a Emitida; ¿se conserva el mismo ID y se genera Nº de póliza único? |
| ALT-06 | Abandono en emisión (paso 1/2/tarjeta) | Cierre/atrás | Debe seguir Cotizada (o Rechazada) sin póliza. |
| ALT-07 | Cambio de forma de pago entre cotización y emisión | Contado↔tarjeta | `[PO]` regla de herencia (INC-05). |
| ALT-08 | Sesión expirada a mitad de emisión | Inactividad | `[PO]` ¿Redirección a login y pérdida de datos? |
| ALT-09 | Acceso directo por URL sin sesión / a emisión de cotización ya emitida | Pegar URL | Redirección a login (RF-02) / bloqueo (RN-06). |
| ALT-10 | Falla técnica en la simulación de pago | Error/timeout | `[PO]` estado resultante (¿Cotizada? ¿Rechazada?). |

## 4. Matriz de edge cases
| ID | Categoría | Caso límite | Datos / condición | Riesgo | Sev. |
|---|---|---|---|---|---|
| EC-01 | BVA | Cuotas límite | 0, 1, 10, 11, -1, 2.5 | Aceptar 11+ o 0 cuotas | Alta |
| EC-02 | BVA | Pasajeros | 0, 1, `[PO]` máx, máx+1, -1, 1.5 | Dato inválido en cotización | Media |
| EC-03 | BVA | DNI | 7, 8, 9 dígitos; `0000000`; letras `1234567A`; con espacios | DNI inválido aceptado | Alta |
| EC-04 | Datos | Placa | `ABC-123`, `abc123`, `" ABC123 "`, `ABC 123`, vacía | Evadir RN-01 por formato/mayúsculas | Alta |
| EC-05 | Datos | Placa editada en Paso 2 | Paso1 `ABC123` → Paso2 `XYZ789` | Bloqueo RN-01 sobre placa equivocada | Alta |
| EC-06 | Datos | Nombre | `O'Connor`, `Ñuñez`, `José`, emoji, 200+ caracteres, solo espacios | Error de persistencia/UI | Media |
| EC-07 | Regla negocio | Placa duplicada en cadena | Cot-A, Cot-B, Cot-C misma placa; emitir B | A y C emitibles por error | Alta |
| EC-08 | Regla negocio | Placa de Rechazada vs Emitida | Cot-A Rechazada, Cot-B (misma placa) Emitida; reintentar A | Doble póliza para la misma placa | Alta |
| EC-09 | Concurrencia | Doble clic en EMITIR/Pagar | 2 requests mismo ID | 2 Nº de póliza / doble cobro | Alta |
| EC-10 | Concurrencia | Misma cotización en 2 pestañas | Emitir en ambas | Póliza duplicada (RN-06) | Alta |
| EC-11 | Tarjeta | Vencimiento | Mes actual, mes anterior, `13/30`, `00/25` | Tarjeta vencida aprobada | Alta |
| EC-12 | Tarjeta | Número/CVV | 15/16/19 dígitos, letras, CVV 2/3/4 dígitos | Validación débil | Media |
| EC-13 | Tiempo | Sesión expira en el segundo exacto de pagar | Token vencido al enviar | Pago aplicado sin sesión o pérdida de estado | Media |
| EC-14 | Tiempo | Cotización sin vigencia | Emitir una cotización de hace 60 días | `[PO]` ¿existe vigencia? | Media |
| EC-15 | Red | Pérdida de conexión durante pago con tarjeta | Corte tras enviar | Estado incierto (¿Emitida/Rechazada/Cotizada?) | Alta |
| EC-16 | Red | Botón Atrás tras emisión exitosa | Back + reenviar | Reemisión de Emitida (RN-06) | Alta |
| EC-17 | Seguridad | Acceso sin sesión | URL directa de Dashboard/Bandeja/Emisión | Violación RF-02 | Alta |
| EC-18 | Seguridad | IDOR en cotización | Cambiar ID en URL por el de otro corredor | Ver/emitir cotizaciones ajenas | Alta |
| EC-19 | Seguridad | Inyección en campos | `' OR 1=1 --`, `<script>alert(1)</script>` en nombre/placa/usuario | SQLi/XSS | Alta |
| EC-20 | Seguridad | Login fuerza bruta / enumeración | N intentos; mensajes distintos usuario vs contraseña | Enumeración de usuarios | Media |
| EC-21 | Seguridad | Datos de tarjeta residuales | Revisar Bandeja, DOM, red, recarga | Incumple RNF-02 | Alta |
| EC-22 | Seguridad | Manipular precio/plan en request | Enviar prima distinta de 480/960/1800 | Viola RN-05 | Alta |

## 5. Preguntas clave para el PO (priorizadas)
1. ¿Habrá más de un corredor? Si sí, ¿cada uno ve solo sus cotizaciones y RN-01 es global o por corredor?
2. ¿Qué datos de tarjeta (números de prueba) producen **aprobada** y cuáles **rechazada** en la simulación?
3. ¿El medio de pago elegido en cotización se hereda a emisión? ¿Puede cambiarse? ¿Las cuotas se vuelven a elegir al emitir con tarjeta?
4. Con pago contado, ¿el estado pasa a Emitida inmediatamente (confirmando §3)?
5. ¿Hay límite de reintentos tras Rechazada? ¿El reintento conserva ID de cotización?
6. ¿Qué campos adicionales conforman "toda la información del contratante" y cuáles se precargan desde la cotización (DNI, nombre)? ¿Son editables?
7. En el Paso 2, si se edita la placa, ¿cuál es la placa oficial para Bandeja y RN-01?
8. Formatos/validaciones: placa (¿`ABC-123`, 6 caracteres?), DNI (¿8 dígitos?), nombre (longitud), pasajeros (rango), cuotas (¿1 permitida?).
9. ¿Mensaje exacto al bloquear una placa ya emitida? ¿Se bloquea también desde el flujo "Continuar a emisión" del Resumen?
10. ¿La Bandeja se ordena por qué criterio? ¿Hay paginación/filtros?
11. ¿Existen cierre de sesión, expiración de sesión y política de intentos fallidos de login?
12. ¿Formato del ID de cotización y del Nº de póliza?
13. ¿Las cotizaciones tienen vigencia (caducidad)?
14. ¿Versión mínima de Chrome para RNF-03?

## 6. Requerimientos ajustados (propuesta)

Solo se modifica lo que 01 deja ambiguo; las decisiones abiertas quedan como `[PO]`.

**Modificados**
- **RF-04:** La Bandeja lista ID, contratante, marca, placa, estado, Nº de póliza y acción, **ordenada por `[PO]` (criterio y sentido)**, mostrando solo las cotizaciones del corredor autenticado `[PO: pregunta 1]`.
- **RF-06:** Nº de póliza vacío (`—`) en Cotizada y Rechazada; visible en Emitida (sin cambios), y **solo se asigna al emitir con éxito**.
- **RF-08:** EMITIR visible en Cotizada y Rechazada, oculto en Emitida. **En Cotizada/Rechazada el botón se muestra aunque la placa ya esté emitida; el bloqueo ocurre al hacer clic (RN-02).**
- **RF-10:** La placa mostrada es editable; **la placa final del Paso 2 sustituye a la del Paso 1 y se valida con el mismo formato `[PO]`**.
- **RF-11:** Contado, o tarjeta en cuotas sin intereses de **1 a 10** `[PO: ¿1 cuota válida?]`.
- **RF-14:** Emisión paso 1: datos del contratante **precargados desde la cotización (placa, DNI, nombre)** más los campos `[PO: lista]`.
- **RF-15:** Medio de pago **precargado desde la cotización y modificable** `[PO]`; si es tarjeta, se confirman las cuotas `[PO]`.
- **RF-16 / RF-18:** Con contado o tarjeta aprobada, el estado pasa a **Emitida** y se muestra el Nº de póliza.
- **RF-19:** Con tarjeta rechazada, estado **Rechazada**, Nº de póliza vacío, EMITIR visible; reintentos `[PO: límite]`.
- **RF-12 / RF-20:** ID de cotización y Nº de póliza únicos, con formato `[PO]`.
- **RN-01/02/03/06:** consolidar en una sola regla: *"Al hacer clic en EMITIR, si existe otra cotización Emitida con la misma placa, o la cotización ya está Emitida, el sistema bloquea la emisión y muestra un mensaje `[PO: texto]`. Las demás cotizaciones con esa placa permanecen Cotizadas/Rechazadas."*
- **RNF-03:** Chrome versión `[PO: número]`. **RNF-04:** existe catálogo de mensajes de error `[PO]`.
- **§8 Fuera de alcance:** aclarar que la concurrencia excluida es *entre corredores*; la del mismo corredor (doble clic, dos pestañas) **sí** se prueba.

**Nuevos `[NUEVO]`** (pendientes de ID oficial)
- **[NUEVO-a]** Cierre de sesión y política de expiración/intentos fallidos de login `[PO]`.
- **[NUEVO-b]** Tabla de transiciones de estado: Cotizada→Emitida (contado/tarjeta aprobada), Cotizada→Rechazada, Rechazada→Emitida, Rechazada→Rechazada; Emitida es terminal.
- **[NUEVO-c]** Criterio de aprobación/rechazo de la tarjeta simulada.
- **[NUEVO-d]** Validaciones de formato para placa, DNI, nombre, pasajeros, tarjeta.

## 7. HU refinadas (propuesta)

> Formato: criterios verificables Given/When/Then resumidos. Todo lo marcado `[PO]` se cierra tras responder la sección 5.

**HU-01 Iniciar sesión** (RF-01, RF-02, RNF-01, RNF-04)
- Dado credenciales válidas, cuando ingreso, entro al Dashboard.
- Dado usuario o contraseña incorrectos, cuando intento ingresar, veo un mensaje `[PO: texto, ¿genérico?]` y permanezco en Login.
- Dado campos vacíos, no puedo enviar y veo indicación por campo.
- La contraseña se muestra enmascarada.
- Dado que no tengo sesión, al abrir por URL cualquier otra pantalla soy redirigido al Login.

**HU-02 Dashboard** (RF-03): igual a la base; agregar: ambas opciones navegan a su pantalla y el Dashboard no es accesible sin sesión.

**HU-03 Bandeja** (RF-04..06, RF-08)
- Columnas: ID, contratante, marca, placa, estado, Nº de póliza, acción.
- Estados válidos: Cotizada, Emitida, Rechazada.
- Nº de póliza `—` en Cotizada/Rechazada; número en Emitida.
- EMITIR visible en Cotizada y Rechazada; no visible en Emitida.
- Orden por `[PO]`; solo cotizaciones del corredor `[PO]`; estado vacío (sin cotizaciones) `[PO: mensaje]`.

**HU-04 Nueva cotización** (RF-07): mismo botón y mismo flujo desde Dashboard y Bandeja; ambos llevan al Paso 1 con formulario vacío.

**HU-05 Paso 1** (RF-09, RN-05)
- Placa, DNI, nombre obligatorios con formato `[PO]`; sin ellos no se avanza y se indica el campo.
- 3 planes con beneficios y **prima anual**: Básico S/ 480, Clásico S/ 960, Premium S/ 1,800; debe elegirse uno.
- Plan, precios no modificables por el usuario.

**HU-06 Paso 2** (RF-10)
- Placa precargada y editable (la editada prevalece, con validación de formato).
- Marca, modelo (dependiente de marca `[PO]`), uso, pasajeros (rango `[PO]`) obligatorios.
- Atrás conserva datos del Paso 1 `[PO]`.

**HU-07 Paso 3** (RF-11, RN-04)
- Contado o tarjeta; cuotas (1–10 `[PO]`) solo visibles/habilitadas con tarjeta; 0, 11, negativos y decimales no se aceptan.
- Al finalizar se crea la cotización con ID único y estado Cotizada.

**HU-08 Resumen** (RF-12, RF-13)
- Muestra datos de los 3 pasos, ID único, estado Cotizada y Nº de póliza vacío.
- Opciones Continuar a emisión (aplica regla de placa `[PO]`) e Ir a Venta vehicular (la cotización aparece en Bandeja).

**HU-09 Emitir desde Bandeja** (RF-08, RN-01/02/03/06) — *dividir si hace falta*
- Clic en EMITIR en Cotizada/Rechazada lleva a Emisión paso 1 **si la placa no tiene una cotización Emitida**; de lo contrario se bloquea con mensaje `[PO]` y la cotización conserva su estado.
- Cotizaciones hermanas con la misma placa de una emitida siguen Cotizadas y no pueden emitirse.
- Una Emitida no muestra EMITIR ni puede reemitirse por URL/atrás del navegador.

**HU-10 Emisión paso 1** (RF-14): datos precargados (placa, DNI, nombre) + campos `[PO]`; obligatorios con validación; Continuar lleva al paso 2.

**HU-11 Emisión paso 2** → propuesta de dividir en tres (S de INVEST):
- **HU-11a Pago contado** (RF-15, RF-16, RF-18, RF-20): contado finaliza, estado Emitida, Nº de póliza único visible.
- **HU-11b Pago con tarjeta aprobada** (RF-17, RF-18, RNF-02): campos número, titular, vencimiento, CVV con validación; aprobada → Emitida + Nº de póliza único; datos de tarjeta no visibles ni guardados después.
- **HU-11c Pago con tarjeta rechazada** (RF-19): estado Rechazada, Nº de póliza `—`, EMITIR visible, mensaje claro (RNF-04), reintento permitido `[PO: límite]`.

**HU nuevas `[NUEVO]`:** cierre/expiración de sesión; reglas de validación de formato (si el PO prefiere centralizarlas).
