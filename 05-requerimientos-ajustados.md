# Requerimientos ajustados — Portal Corredor Vought Seguros (v2)

> Versión consolidada de `01-requerimientos.md` con los hallazgos de `03-auditoria-fase1.md` y las respuestas del PO.
> Los IDs RF-01..RF-20, RN-01..RN-06 y RNF-01..RNF-04 se conservan; los **nuevos** (RF-21+, RN-07+, RNF-05+) están marcados **[NUEVO]**; los modificados **[MOD]**.
> `[SUPUESTO]` = no definido por el PO, pendiente de confirmar.

## 1. Resumen del sistema
Portal web de **Vought Seguros** (aseguradora ficticia) de uso **exclusivo del corredor de seguros**. El corredor inicia sesión, cotiza pólizas vehiculares y las emite. El contratante no accede al sistema. Alcance: ramo **Seguro Vehicular**; pago con tarjeta **simulado**.

**Corredores:** el negocio contempla varios corredores; **este sistema de pruebas opera con un solo corredor**. Cada corredor ve únicamente sus cotizaciones.

**Módulos:** Acceso · Dashboard · Venta vehicular (Bandeja) · Cotización vehicular (3 pasos + resumen) · Emisión vehicular (2 pasos).

## 2. Estados de una cotización
| Estado | Cuándo se asigna | Nº póliza | EMITIR |
|---|---|---|---|
| Cotizada | Al terminar la cotización | `—` | Visible |
| Emitida | Pago contado, o tarjeta aprobada | Se muestra | No se muestra |
| Rechazada | Tarjeta rechazada | `—` | Visible (reintento sin límite) |

**[NUEVO] Transiciones permitidas:** Cotizada→Emitida · Cotizada→Rechazada · Rechazada→Emitida · Rechazada→Rechazada. **Emitida es estado terminal.**

## 3. Planes (fijos, anuales, en S/)
| Plan | Prima anual | Beneficios |
|---|---|---|
| Básico | S/ 480 | Responsabilidad civil frente a terceros, defensa legal |
| Clásico | S/ 960 | Lo del Básico + choque y robo total, asistencia en carretera |
| Premium | S/ 1,800 | Lo del Clásico + daños parciales, auto de reemplazo, cobertura de lunas |

## 4. Requerimientos funcionales

### Acceso y navegación
| ID | Requerimiento | Prio. |
|---|---|---|
| RF-01 **[MOD]** | Iniciar sesión con usuario y contraseña. Si los datos son incorrectos o faltan, se muestra un **mensaje de error genérico** que no revela cuál dato falló. | Alta |
| RF-02 | Todas las pantallas requieren sesión iniciada; sin sesión se redirige al Login. | Alta |
| RF-03 | Tras el login se muestra el Dashboard con acceso a Venta vehicular y Nueva cotización. | Alta |
| RF-25 **[NUEVO]** `[SUPUESTO]` | **Bloqueo temporal de login:** tras 5 intentos fallidos consecutivos del mismo usuario (exista o no) el acceso se bloquea 60 segundos, incluso con la clave correcta, con el mensaje "Demasiados intentos fallidos. Espere un momento e intente nuevamente." Un acceso exitoso reinicia el contador. Valores a confirmar con el PO. | Alta |
| RF-21 **[NUEVO]** | El corredor puede **cerrar sesión** desde cualquier pantalla interna; tras cerrar, el botón Atrás no debe mostrar pantallas internas. No hay expiración de sesión por ahora. | Alta |

### Venta vehicular (Bandeja)
| ID | Requerimiento | Prio. |
|---|---|---|
| RF-04 | La Bandeja lista las cotizaciones del corredor con: ID, contratante, marca, placa, estado, Nº de póliza y acción. | Alta |
| RF-05 | Estados: Cotizada, Emitida, Rechazada. | Alta |
| RF-06 | Nº de póliza vacío (`—`) en Cotizada y Rechazada; visible en Emitida. | Alta |
| RF-07 | Botón **Nueva cotización** en la Bandeja y en el Dashboard: mismo flujo, dos puntos de entrada. | Alta |
| RF-08 **[MOD]** | EMITIR visible en Cotizada y Rechazada; oculto en Emitida. El botón se muestra aunque la placa ya esté emitida: el bloqueo ocurre al hacer clic (RN-02). | Alta |
| RF-22 **[NUEVO]** | La Bandeja ordena por **fecha de creación descendente** (más reciente primero). | Alta |
| RF-23 **[NUEVO]** | La Bandeja pagina de **10 cotizaciones por página**; la paginación solo aparece si hay más de 10. | Alta |

### Cotización vehicular
| ID | Requerimiento | Prio. |
|---|---|---|
| RF-09 **[MOD]** | **Paso 1:** placa, DNI y nombre del contratante (obligatorios, con formato RN-08) y selección de 1 de los 3 planes. | Alta |
| RF-10 **[MOD]** | **Paso 2:** placa precargada y editable (la editada prevalece, mismo formato); marca, modelo, uso y pasajeros **obligatorios**. **Pasajeros: listbox 1 a 8.** | Alta |
| RF-11 **[MOD]** | **Paso 3:** forma de pago **contado** o **tarjeta**. Con tarjeta, **listbox de cuotas 0 a 10**; **0 y 1 equivalen a pago directo**, 2–10 son cuotas sin intereses. Con contado el listbox no aplica. | Alta |
| RF-12 **[MOD]** | Al terminar se genera la cotización con **ID único de 6 dígitos numéricos aleatorios sin repetirse**, estado Cotizada, y un resumen con toda la información. | Alta |
| RF-13 | El resumen ofrece **Continuar a emisión** e **Ir a Venta vehicular**. | Alta |

### Emisión vehicular
| ID | Requerimiento | Prio. |
|---|---|---|
| RF-14 **[MOD]** | **Paso 1:** datos del contratante, **todos obligatorios**: DNI (8 dígitos numéricos), Número, Nombre, Apellidos y Edad (RN-09). DNI y nombre llegan precargados de la cotización. | Alta |
| RF-15 **[MOD]** | **Paso 2:** el medio de pago **se hereda automáticamente** de la cotización; el corredor puede cambiarlo a contado o tarjeta. Si es tarjeta, se confirman las cuotas (0–10). | Alta |
| RF-16 **[MOD]** | Pago **contado**: la emisión termina, el estado pasa a **Emitida de inmediato** y se muestra el Nº de póliza. | Alta |
| RF-17 | Pago con **tarjeta**: se solicitan número, titular, vencimiento y CVV. | Alta |
| RF-18 | Tarjeta aprobada: estado Emitida y se muestra el Nº de póliza. | Alta |
| RF-19 **[MOD]** | Tarjeta rechazada: estado **Rechazada**, Nº de póliza vacío, EMITIR visible, mensaje comprensible. **Reintentos sin límite.** | Alta |
| RF-20 | Se genera un Nº de póliza **único** por cada emisión exitosa. | Alta |
| RF-24 **[NUEVO]** | **Criterio de la tarjeta simulada** `[SUPUESTO S-01]`: solo las tarjetas de prueba aprobadas dan "aprobada" (`4111111111111111`, `5555555555554444`); toda otra tarjeta con formato válido se rechaza (ej. `4000000000000002`, `5105105105105100`). Pendiente de que el PO defina su conjunto definitivo. | Alta |

## 5. Reglas de negocio
| ID | Regla |
|---|---|
| RN-01 **[MOD]** | Una placa con una cotización **Emitida** no puede emitirse de nuevo. Solo puede repetirse en cotizaciones Cotizada o Rechazada. La comparación no distingue mayúsculas/minúsculas ni espacios laterales. |
| RN-02 **[MOD]** | El bloqueo se aplica **al hacer clic en EMITIR** (y se revalida al confirmar el pago). La cotización sí está permitida. Mensaje: **"La placa ya ha sido emitida"**. La cotización conserva su estado. |
| RN-03 | Si varias cotizaciones Cotizadas comparten placa y una se emite, las demás siguen Cotizadas pero no pueden emitirse. |
| RN-04 **[MOD]** | Las cuotas sin intereses aplican solo con tarjeta: listbox 0–10 (0 y 1 = pago directo). |
| RN-05 | El precio de cada plan es fijo (sección 3). |
| RN-06 | Una cotización Emitida no puede volver a emitirse (ni por URL, ni por Atrás, ni por doble envío). |
| RN-07 **[NUEVO]** | **Placa oficial = la vigente al momento de la emisión.** Si se edita en el Paso 2 o en la emisión, la última prevalece y es la que se valida con RN-01. |
| RN-08 **[NUEVO]** | **Placa:** 6 caracteres alfanuméricos (letras y números), sin caracteres especiales ni espacios internos. Se guarda en mayúsculas. |
| RN-09 **[NUEVO]** | **Edad del contratante** `[SUPUESTO S-02]`: mayor de 18 y menor de 70 → válidos 19 a 69 (18 y 70 se rechazan). |
| RN-10 **[NUEVO]** | Las cotizaciones **no caducan**. |
| RN-11 **[NUEVO]** | **DNI:** exactamente 8 dígitos numéricos (en cotización y emisión `[SUPUESTO S-04]`). **Número** del contratante: 9 dígitos numéricos `[SUPUESTO S-03]`. |

## 6. Requerimientos no funcionales
| ID | Requerimiento |
|---|---|
| RNF-01 | La contraseña no se muestra en texto plano. |
| RNF-02 | Los datos completos de la tarjeta no se muestran tras el envío ni se guardan (ni en Bandeja, ni en almacenamiento del navegador, ni en el servidor). |
| RNF-03 | Funciona en la versión actual de Google Chrome. |
| RNF-04 **[MOD]** | Mensajes de error **genéricos o que expliquen claramente qué ocurre**, sin detalles técnicos ni trazas. |
| RNF-08 **[NUEVO]** `[SUPUESTO]` | **Formatos de entrada:** la edad se escribe solo con dígitos, sin ceros a la izquierda ni signos; los textos (nombre, apellidos, titular) no admiten caracteres de control (NUL, saltos de línea, tabulaciones). |
| RNF-09 **[NUEVO]** | **Diseño adaptable:** las pantallas no generan scroll horizontal a 500 px (zoom 200 %) ni a 375 px (móvil); la Bandeja se muestra en tarjetas en pantallas angostas. Enter en un campo ejecuta la acción principal del paso. |
| RNF-06 **[NUEVO]** | Las utilidades de prueba (p. ej. reinicio de datos) solo existen en el entorno de pruebas (`TEST_MODE=1`); en cualquier otro arranque responden 404. |
| RNF-07 **[NUEVO]** | Un fallo de red no deja la pantalla bloqueada: se muestra un mensaje claro, se permite reintentar y, si la emisión llegó al servidor, se muestra la póliza emitida. |
| RNF-05 **[NUEVO]** | Ningún dato del contratante ni de otro corredor es accesible manipulando IDs en URL o payload (IDOR); acceso ajeno responde "no encontrada". |

## 7. Fuera de alcance
- Otros ramos (hogar, salud, vida).
- Concurrencia **entre corredores** emitiendo la misma placa (el sistema de pruebas usa un solo corredor). La concurrencia del mismo corredor (doble clic, dos pestañas) **sí** se considera.
- Cobro real con pasarela de pago.
- Acceso del contratante al sistema.
- Expiración de sesión y caducidad de cotizaciones.

## 8. Pendientes de confirmar con el PO
S-01 conjunto definitivo de tarjetas aprobada/rechazada · S-02 ¿18 años es válido? · S-03 formato de "Número" · S-04 formato del DNI en cotización · textos exactos de mensajes · catálogo de marcas/modelos/usos · formato del Nº de póliza.
