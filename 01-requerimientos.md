# Sistema a testear: Portal Corredor Vought Seguros (Venta de Seguros Vehiculares)

## 1. Resumen del sistema

Portal web de **Vought Seguros** (aseguradora ficticia), de uso **exclusivo para el corredor de seguros**. El corredor inicia sesión, cotiza pólizas vehiculares para sus clientes (contratantes) y las emite. El contratante **no** accede al sistema; el corredor registra sus datos.

**Alcance:** un único ramo, **Seguro Vehicular**. El pago con tarjeta es **simulado** (entorno de pruebas de sistema).

**Módulos:**

| Módulo | Descripción |
|---|---|
| Acceso | Login con usuario y contraseña |
| Dashboard | Pantalla de inicio con acceso a Venta vehicular y Nueva cotización |
| Venta vehicular | Bandeja con las cotizaciones, su estado y número de póliza |
| Cotización vehicular | Flujo de 3 pasos más resumen de cotización |
| Emisión vehicular | Flujo de 2 pasos que termina en un número de póliza |

**Flujo general:**

```
Login → Dashboard ─┬─► Nueva cotización (3 pasos) → Resumen ─┬─► Emisión (directo)
                   │                                          └─► Venta vehicular
                   └─► Venta vehicular (Bandeja) ─┬─► [Nueva cotización]
                                                  └─► [EMITIR] ─► Emisión (2 pasos) ─► Nº de póliza
```

## 2. Actor

| Actor | Descripción |
|---|---|
| Corredor de seguros | Único usuario del sistema. Cotiza y emite pólizas en nombre del contratante. |

## 3. Estados de una cotización

| Estado | Cuándo se asigna | Nº de póliza | Botón EMITIR |
|---|---|---|---|
| Cotizada | Al terminar la cotización | Vacío (`—`) | Visible |
| Emitida | Emisión exitosa (contado, o tarjeta aprobada) | Se muestra | No se muestra |
| Rechazada | El pago con tarjeta es rechazado | Vacío (`—`) | Visible (permite reintentar) |

## 4. Planes de seguro (ficticios y fijos)

Los precios son fijos: no dependen de marca, modelo, uso ni pasajeros. Montos anuales en soles (S/).

| Plan | Prima anual | Beneficios |
|---|---|---|
| Básico | S/ 480 | Responsabilidad civil frente a terceros, defensa legal |
| Clásico | S/ 960 | Lo del Básico, más choque y robo total, asistencia en carretera |
| Premium | S/ 1,800 | Lo del Clásico, más daños parciales, auto de reemplazo, cobertura de lunas |

## 5. Requerimientos funcionales

### Acceso y navegación

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-01 | El sistema debe permitir al corredor iniciar sesión con usuario y contraseña. | Alta |
| RF-02 | Las pantallas del sistema solo deben ser accesibles con sesión iniciada. | Alta |
| RF-03 | El sistema debe mostrar un Dashboard tras el login, con acceso a Venta vehicular y a Nueva cotización. | Alta |

### Venta vehicular (Bandeja)

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-04 | La Bandeja debe listar las cotizaciones con: ID, contratante, marca, placa, estado, Nº de póliza y acción. | Alta |
| RF-05 | Cada cotización debe tener un estado: Cotizada, Emitida o Rechazada (ver sección 3). | Alta |
| RF-06 | La columna **Nº de póliza** es obligatoria. Debe estar vacía en Cotizada y Rechazada, y mostrar el número en Emitida. | Alta |
| RF-07 | La Bandeja debe tener un botón **Nueva cotización**. Es el mismo botón y flujo que el del Dashboard (dos puntos de entrada, una sola funcionalidad). | Alta |
| RF-08 | El botón **EMITIR** debe mostrarse en cotizaciones Cotizada y Rechazada, y no mostrarse en Emitida. | Alta |

### Cotización vehicular

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-09 | **Paso 1:** el corredor ingresa placa, DNI y nombre del contratante, y selecciona un plan entre los 3 disponibles. | Alta |
| RF-10 | **Paso 2:** muestra la placa (editable) y permite seleccionar marca, modelo, uso del vehículo y número de pasajeros. | Alta |
| RF-11 | **Paso 3:** el corredor elige la forma de pago: contado, o tarjeta en cuotas sin intereses (de 1 a 10 cuotas como máximo). | Alta |
| RF-12 | Al terminar, el sistema debe generar la cotización con un **ID único**, estado Cotizada, y mostrar un resumen con toda la información recaudada. | Alta |
| RF-13 | El resumen debe ofrecer dos opciones: **Continuar a emisión** e **Ir a Venta vehicular**. | Alta |

### Emisión vehicular

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-14 | Emisión **paso 1:** el corredor completa toda la información del contratante. | Alta |
| RF-15 | Emisión **paso 2:** el corredor selecciona el medio de pago: contado o tarjeta. | Alta |
| RF-16 | Si el pago es al **contado**, la emisión termina y el sistema muestra el Nº de póliza. | Alta |
| RF-17 | Si el pago es con **tarjeta**, el sistema solicita los datos de la tarjeta (número, titular, vencimiento, CVV). | Alta |
| RF-18 | Con tarjeta aprobada, la emisión termina, el estado pasa a Emitida y se muestra el Nº de póliza. | Alta |
| RF-19 | Con tarjeta rechazada, el estado pasa a **Rechazada** y se permite volver a emitir. | Alta |
| RF-20 | El sistema debe generar un Nº de póliza único por cada emisión exitosa. | Alta |

## 6. Reglas de negocio

| ID | Regla |
|---|---|
| RN-01 | **Una placa emitida no puede emitirse nuevamente.** Solo puede haber placas repetidas en cotizaciones Cotizada o Rechazada. |
| RN-02 | El bloqueo por placa duplicada se aplica **al intentar emitir** (clic en EMITIR). La cotización sí está permitida. |
| RN-03 | Si hay varias cotizaciones Cotizadas con la misma placa y una se emite, las demás siguen Cotizadas pero no pueden emitirse. |
| RN-04 | Las cuotas sin intereses aplican solo a pago con tarjeta, con un máximo de 10. |
| RN-05 | El precio de cada plan es fijo (sección 4). |
| RN-06 | Una cotización Emitida no puede volver a emitirse. |

## 7. Requerimientos no funcionales

| ID | Requerimiento |
|---|---|
| RNF-01 | La contraseña no debe mostrarse en texto plano en pantalla. |
| RNF-02 | Los datos completos de la tarjeta no deben mostrarse una vez enviados ni guardarse en la Bandeja. |
| RNF-03 | El sistema debe funcionar en la versión actual de Google Chrome. |
| RNF-04 | Los mensajes de error deben ser claros y comprensibles para el corredor. |

## 8. Fuera de alcance

- Otros ramos de seguros (hogar, salud, vida).
- Concurrencia entre varios corredores emitiendo la misma placa al mismo tiempo (no se considera en esta etapa de pruebas de sistema).
- Cobro real con pasarela de pago.
- Acceso del contratante al sistema.
