# Diseño de pruebas — Portal Corredor Vought Seguros (Fases 2, 3 y 4)

Entrada: `01-requerimientos.md`, `02-historias-usuario-base.md`, `03-auditoria-fase1.md` + respuestas del PO tras el Quality Gate 1.

## 0. Decisiones del PO incorporadas

| Tema | Decisión |
|---|---|
| Bandeja | Orden **descendente por fecha de creación**; **paginación de 10** cotizaciones por página |
| Emisión paso 1 | Todos los campos obligatorios: **DNI (8 números)**, **Número**, **Nombre**, **Apellidos**, **edad (>18 y <70)** |
| Pasajeros | Listbox **1 a 8** |
| Cuotas | Listbox **0 a 10**; **0 y 1 = pago directo**, 2–10 = cuotas sin intereses |
| Mensajes | Genéricos y comprensibles (login: error genérico) |
| Corredores | Existen más corredores en el negocio; **este sistema de pruebas usa 1 solo** |
| Medio de pago | Se **hereda automáticamente** de la cotización; el contratante puede cambiarlo en emisión |
| Contado | Pasa a **Emitida de inmediato** (pago en efectivo) |
| Reintentos tras Rechazada | **Sin límite** |
| Placa oficial | La **vigente en la emisión** |
| Placa | **6 caracteres alfanuméricos**, sin caracteres especiales |
| Placa ya emitida | Mostrar mensaje indicando que **la placa ya ha sido emitida** |
| Sesión | Solo **cierre de sesión** (sin expiración por ahora) |
| ID cotización | **6 dígitos numéricos aleatorios, no repetidos** |
| Vigencia | Las cotizaciones **no caducan** |

### Supuestos operativos `[SUPUESTO]` (el PO no los definió; confirmar antes de ejecutar)
- **S-01 Tarjetas simuladas:** la respuesta del PO sobre qué tarjeta se aprueba o rechaza no fue concluyente (queda "para un futuro crear datos válidos e inválidos"). Se usan datos de prueba estándar: aprobada `4111111111111111`, rechazada `4000000000000002`. **Bloqueante para la Fase 5.**
- **S-02 Edad:** se interpreta literal: válidas 19–69; 18 y 70 se rechazan. Confirmar si 18 es válida (mayoría de edad).
- **S-03 "Número"** del contratante = celular de 9 dígitos numéricos.
- **S-04 DNI en cotización (Paso 1)** usa la misma regla: 8 dígitos numéricos.
- **S-05 Textos de mensaje:** login `"Usuario o contraseña incorrectos"`; placa `"La placa ya ha sido emitida"`; campos `"Este campo es obligatorio"`. Se verifica el sentido, no la redacción literal.
- **S-06 Credenciales de prueba:** `corredor01` / `Vought#2026`.
- **S-07 Placa editada en el Paso 2** sustituye a la del Paso 1; la que quede vigente en emisión es la oficial para RN-01.
- **S-08 Tarjeta:** campos número (16 dígitos), titular, vencimiento `MM/AA` futuro, CVV 3 dígitos.
- **S-09 Tiempo de QA:** no se indicó ventana; se asumen **20 horas** (editable en la Fase 3).

---

# FASE 2 — Criterios de Aceptación y Casos de Prueba

## 2.1 Criterios de Aceptación (BDD / Gherkin)

```gherkin
Característica: HU-01 Iniciar sesión
  Escenario: AC-01.1 - Ingreso correcto
    Dado que el corredor está en la pantalla de Login
    Cuando ingresa usuario "corredor01" y contraseña "Vought#2026"
    Entonces ve el Dashboard

  Esquema del escenario: AC-01.2 - Credenciales o campos inválidos
    Dado que el corredor está en la pantalla de Login
    Cuando ingresa usuario "<usuario>" y contraseña "<clave>"
    Entonces permanece en Login y ve "<mensaje>"
    Ejemplos:
      | usuario     | clave       | mensaje                                   |
      | corredor01  | Clave#999   | Usuario o contraseña incorrectos          |
      | noexiste99  | Vought#2026 | Usuario o contraseña incorrectos          |
      |             |             | Este campo es obligatorio (por campo)     |

  Escenario: AC-01.3 - Contraseña oculta
    Cuando el corredor escribe su contraseña
    Entonces los caracteres se muestran enmascarados

  Escenario: AC-01.4 - Acceso sin sesión
    Dado que no hay sesión iniciada
    Cuando se abre directamente la URL de Bandeja, Dashboard o Emisión
    Entonces el sistema redirige al Login

Característica: HU-02 Dashboard y cierre de sesión
  Escenario: AC-02.1 - Opciones y navegación
    Dado que el corredor inició sesión
    Entonces el Dashboard muestra "Venta vehicular" y "Nueva cotización" y cada una lleva a su pantalla
  Escenario: AC-02.2 - Cierre de sesión
    Cuando el corredor cierra sesión
    Entonces vuelve al Login y el botón Atrás no muestra pantallas internas

Característica: HU-03 Bandeja de Venta vehicular
  Escenario: AC-03.1 - Columnas y estados
    Entonces la Bandeja muestra ID, contratante, marca, placa, estado, Nº de póliza y acción
    Y el Nº de póliza es "—" en Cotizada y Rechazada y un número en Emitida
  Escenario: AC-03.2 - Orden
    Entonces las cotizaciones se listan de la más reciente a la más antigua por fecha de creación
  Esquema del escenario: AC-03.3 - Paginación de 10
    Dado que existen <total> cotizaciones
    Entonces la página 1 muestra <pag1> y existen <paginas> páginas
    Ejemplos:
      | total | pag1 | paginas |
      | 9     | 9    | 1       |
      | 10    | 10   | 1       |
      | 11    | 10   | 2       |
  Esquema del escenario: AC-03.4 - Botón EMITIR por estado
    Dado una cotización en estado "<estado>"
    Entonces el botón EMITIR "<visible>"
    Ejemplos:
      | estado   | visible |
      | Cotizada | se muestra |
      | Rechazada| se muestra |
      | Emitida  | no se muestra |

Característica: HU-04 Nueva cotización
  Escenario: AC-04.1 - Dos puntos de entrada, un solo flujo
    Cuando el corredor pulsa "Nueva cotización" en Dashboard o en Bandeja
    Entonces llega al Paso 1 con el formulario vacío

Característica: HU-05 Cotizar Paso 1
  Escenario: AC-05.1 - Paso 1 completo
    Cuando ingresa placa "ABC123", DNI "45879632", nombre "Carlos Quispe Rojas" y elige plan "Clásico"
    Entonces avanza al Paso 2
  Esquema del escenario: AC-05.2 - Validación de placa y DNI
    Cuando ingresa placa "<placa>" y DNI "<dni>"
    Entonces "<resultado>"
    Ejemplos:
      | placa    | dni        | resultado                  |
      | ABC12    | 45879632   | Rechaza placa (5 caracteres) |
      | ABC1234  | 45879632   | Rechaza placa (7 caracteres) |
      | ABC-12   | 45879632   | Rechaza placa (carácter especial) |
      | ABC123   | 4587963    | Rechaza DNI (7 dígitos)    |
      | ABC123   | 458796321  | Rechaza DNI (9 dígitos)    |
      | ABC123   | 4587963A   | Rechaza DNI (letra)        |
  Escenario: AC-05.3 - Planes y precios fijos
    Entonces se muestran Básico S/ 480, Clásico S/ 960 y Premium S/ 1,800 con sus beneficios
  Escenario: AC-05.4 - Campos o plan faltantes
    Cuando no completa un campo o no elige plan
    Entonces no puede avanzar y se indica el campo faltante

Característica: HU-06 Cotizar Paso 2
  Escenario: AC-06.1 - Datos del vehículo
    Entonces la placa aparece precargada y editable; marca, modelo, uso y pasajeros son obligatorios
  Escenario: AC-06.2 - Listbox de pasajeros
    Entonces el listbox ofrece exactamente los valores 1, 2, 3, 4, 5, 6, 7 y 8
  Escenario: AC-06.3 - Edición de placa
    Cuando cambia la placa "ABC123" por "XYZ789"
    Entonces la placa vigente de la cotización es "XYZ789"

Característica: HU-07 Cotizar Paso 3
  Esquema del escenario: AC-07.1 - Forma de pago y cuotas
    Cuando elige "<medio>" con "<cuotas>" cuotas
    Entonces "<resultado>"
    Ejemplos:
      | medio    | cuotas | resultado |
      | Contado  | n/a    | Se genera la cotización; listbox de cuotas deshabilitado |
      | Tarjeta  | 0      | Se genera la cotización (pago directo) |
      | Tarjeta  | 1      | Se genera la cotización (pago directo) |
      | Tarjeta  | 2      | Se genera con 2 cuotas sin intereses |
      | Tarjeta  | 10     | Se genera con 10 cuotas sin intereses |
  Escenario: AC-07.2 - Límite de cuotas
    Entonces el listbox no ofrece 11 ni valores negativos

Característica: HU-08 Resumen
  Escenario: AC-08.1 - Resumen y estado
    Entonces muestra datos de los 3 pasos, ID de 6 dígitos y estado Cotizada
  Escenario: AC-08.2 - Unicidad del ID
    Entonces dos cotizaciones nunca comparten ID
  Escenario: AC-08.3 - Opciones
    Entonces ofrece "Continuar a emisión" e "Ir a Venta vehicular"

Característica: HU-09 Emitir desde la Bandeja (RN-01/02/03/06)
  Escenario: AC-09.1 - Emisión permitida
    Dado una cotización Cotizada cuya placa no tiene póliza emitida
    Cuando pulsa EMITIR
    Entonces entra al Paso 1 de emisión
  Escenario: AC-09.2 - Placa ya emitida
    Dado que la placa "ABC123" tiene una cotización Emitida
    Cuando pulsa EMITIR en otra cotización con la placa "ABC123"
    Entonces ve "La placa ya ha sido emitida" y la cotización conserva su estado
  Escenario: AC-09.3 - Una Emitida no se reemite
    Entonces no existe EMITIR y el acceso por URL o por Atrás al flujo no genera una segunda póliza
  Escenario: AC-09.4 - Cotizaciones hermanas
    Dado Cot-A, Cot-B y Cot-C Cotizadas con la placa "ABC123"
    Cuando se emite Cot-B
    Entonces Cot-A y Cot-C siguen Cotizadas y al pulsar EMITIR se bloquean

Característica: HU-10 Emisión Paso 1
  Escenario: AC-10.1 - Datos completos
    Cuando completa DNI "45879632", Número "987654321", Nombre "Carlos", Apellidos "Quispe Rojas", edad "35"
    Entonces avanza al Paso 2 de emisión
  Esquema del escenario: AC-10.2 - Edad
    Cuando ingresa edad "<edad>"
    Entonces "<resultado>"
    Ejemplos:
      | edad | resultado |
      | 17   | Rechaza   |
      | 18   | Rechaza [S-02] |
      | 19   | Acepta    |
      | 69   | Acepta    |
      | 70   | Rechaza [S-02] |
      | 71   | Rechaza   |
  Escenario: AC-10.3 - Obligatoriedad y DNI
    Cuando deja vacío cualquier campo o ingresa DNI de 7 o 9 dígitos
    Entonces no avanza y se indica el error
  Escenario: AC-10.4 - Precarga
    Entonces DNI y nombre de la cotización aparecen precargados

Característica: HU-11 Emisión Paso 2
  Escenario: AC-11.1 - Contado
    Cuando elige Contado
    Entonces la emisión termina, el estado pasa a Emitida de inmediato y se muestra un Nº de póliza único
  Escenario: AC-11.2 - Herencia y cambio de medio de pago
    Dado una cotización creada con Tarjeta
    Entonces el Paso 2 aparece con Tarjeta preseleccionada y el corredor puede cambiar a Contado (y viceversa)
  Escenario: AC-11.3 - Tarjeta aprobada
    Cuando paga con tarjeta aprobada
    Entonces estado Emitida, se muestra Nº de póliza y los datos de la tarjeta dejan de ser visibles
  Escenario: AC-11.4 - Tarjeta rechazada
    Cuando paga con tarjeta rechazada
    Entonces estado Rechazada, Nº de póliza "—", EMITIR visible y mensaje comprensible
  Escenario: AC-11.5 - Reintentos
    Entonces se puede volver a emitir sin límite; al aprobarse pasa a Emitida
  Escenario: AC-11.6 - Validación de tarjeta
    Entonces se rechazan número de 15 dígitos, vencimiento pasado y CVV de 2 dígitos
```

## 2.2 Matriz de Casos de Prueba

Columnas: ID · Trazabilidad (HU / AC / origen Fase 1) · Título · Tipo · Técnica · Precondiciones · Pasos · Datos · Resultado esperado.

| ID | Trazab. | Título | Tipo | Técnica | Precond. | Pasos | Datos | Resultado esperado |
|---|---|---|---|---|---|---|---|---|
| TC-001 | HU-01/AC-01.1 | Iniciar sesión con credenciales válidas | Positivo | EP | Usuario creado [S-06] | 1. Abrir Login 2. Ingresar datos 3. Pulsar Ingresar | corredor01 / Vought#2026 | Se muestra el Dashboard |
| TC-002 | HU-01/AC-01.2 | Rechazar contraseña incorrecta | Negativo | EP | Ídem | 1. Ingresar datos 2. Ingresar | corredor01 / Clave#999 | Permanece en Login; "Usuario o contraseña incorrectos" |
| TC-003 | HU-01/AC-01.2/EC-20 | Mismo mensaje con usuario inexistente | Negativo | EP | Ídem | 1. Ingresar datos 2. Ingresar | noexiste99 / Vought#2026 | Mismo mensaje que TC-002 (no revela si el usuario existe) |
| TC-004 | HU-01/AC-01.2 | Campos vacíos en Login | Negativo | EP | Ninguna | 1. Dejar ambos vacíos 2. Ingresar | usuario "", clave "" | No ingresa; indica campos obligatorios |
| TC-005 | HU-01/AC-01.3/RNF-01 | Contraseña enmascarada | Positivo | EP | Ninguna | 1. Escribir clave 2. Observar el campo | Vought#2026 | Se ve como puntos/asteriscos |
| TC-006 | HU-01/AC-01.4/EC-17 | Acceso a Bandeja por URL sin sesión | Negativo | Flujo E2E | Sesión cerrada | 1. Pegar URL de Bandeja en pestaña nueva | URL de Bandeja | Redirige a Login |
| TC-007 | HU-01/AC-01.2/EC-19 | Inyección SQL en usuario | Negativo | EP | Ninguna | 1. Ingresar datos 2. Ingresar | usuario `' OR 1=1 --` / clave x | No ingresa; mensaje genérico; sin error técnico |
| TC-008 | HU-02/AC-02.1 | Opciones del Dashboard navegan | Positivo | Flujo E2E | Sesión activa | 1. Clic en Venta vehicular 2. Volver 3. Clic en Nueva cotización | — | Bandeja y Paso 1 respectivamente |
| TC-009 | HU-02/AC-02.2 | Cerrar sesión y probar Atrás | Positivo | Flujo E2E | Sesión activa | 1. Cerrar sesión 2. Pulsar Atrás | — | Login; Atrás no muestra pantallas internas |
| TC-010 | HU-03/AC-03.1 | Columnas y Nº de póliza por estado | Positivo | EP | 1 Cotizada, 1 Emitida, 1 Rechazada | 1. Abrir Bandeja 2. Revisar columnas | Estados citados | 7 columnas; póliza "—" en Cotizada/Rechazada, número en Emitida |
| TC-011 | HU-03/AC-03.2 | Orden descendente por fecha | Positivo | EP | Crear Cot-1, Cot-2, Cot-3 en ese orden | 1. Abrir Bandeja | IDs de las 3 | Orden: Cot-3, Cot-2, Cot-1 |
| TC-012 | HU-03/AC-03.3 | Paginación con 9 cotizaciones | Límite | BVA | Exactamente 9 | 1. Abrir Bandeja | 9 cot. | 9 filas; sin página 2 |
| TC-013 | HU-03/AC-03.3 | Paginación con 10 cotizaciones | Límite | BVA | Exactamente 10 | Ídem | 10 cot. | 10 filas; sin página 2 |
| TC-014 | HU-03/AC-03.3 | Paginación con 11 cotizaciones | Límite | BVA | Exactamente 11 | 1. Abrir Bandeja 2. Ir a página 2 | 11 cot. | Pág. 1: 10; pág. 2: 1 (la más antigua) |
| TC-015 | HU-03/AC-03.4 | EMITIR según estado | Positivo | Tabla de Decisión | 1 de cada estado | 1. Revisar columna acción | — | Visible en Cotizada y Rechazada; oculto en Emitida |
| TC-016 | HU-04/AC-04.1 | Nueva cotización desde Dashboard y Bandeja | Positivo | Flujo E2E | Sesión activa | 1. Pulsar el botón en Dashboard 2. Volver 3. Pulsar el de Bandeja | — | Ambos llevan al Paso 1 vacío |
| TC-017 | HU-05/AC-05.1 | Paso 1 completo | Positivo | EP | Sesión activa | 1. Ingresar datos 2. Elegir plan 3. Continuar | ABC123 / 45879632 / Carlos Quispe Rojas / Clásico | Avanza al Paso 2 |
| TC-018 | HU-05/AC-05.2 | Placa de 5 caracteres | Límite | BVA | Paso 1 | 1. Ingresar datos 2. Continuar | ABC12 | Rechaza placa |
| TC-019 | HU-05/AC-05.2 | Placa de 7 caracteres | Límite | BVA | Paso 1 | Ídem | ABC1234 | Rechaza placa |
| TC-020 | HU-05/AC-05.2/EC-04 | Placa con carácter especial | Negativo | EP | Paso 1 | Ídem | ABC-12 | Rechaza placa |
| TC-021 | HU-05/AC-05.2/EC-03 | DNI de 7 dígitos | Límite | BVA | Paso 1 | Ídem | 4587963 | Rechaza DNI |
| TC-022 | HU-05/AC-05.2/EC-03 | DNI de 9 dígitos | Límite | BVA | Paso 1 | Ídem | 458796321 | Rechaza DNI |
| TC-023 | HU-05/AC-05.2/EC-03 | DNI con letra | Negativo | EP | Paso 1 | Ídem | 4587963A | Rechaza DNI |
| TC-024 | HU-05/AC-05.3/EC-22 | Planes y precios fijos | Positivo | EP | Paso 1 | 1. Revisar los 3 planes | 480 / 960 / 1,800 | Montos y beneficios según 01 §4 |
| TC-025 | HU-05/AC-05.4 | Avanzar sin plan | Negativo | Tabla de Decisión | Paso 1 con datos completos | 1. No elegir plan 2. Continuar | ABC123 / 45879632 / Carlos Quispe Rojas | No avanza; pide elegir plan |
| TC-026 | HU-06/AC-06.2 | Listbox de pasajeros 1–8 | Límite | BVA | Paso 2 | 1. Abrir listbox | — | Solo 1 a 8; sin 0 ni 9 |
| TC-027 | HU-06/AC-06.3/EC-05 | Editar placa en Paso 2 | Positivo | EP | Paso 2 con ABC123 | 1. Cambiar placa 2. Terminar cotización 3. Ver Bandeja | XYZ789 | La Bandeja muestra XYZ789 |
| TC-028 | HU-06/AC-06.1 | Paso 2 sin marca/modelo | Negativo | EP | Paso 2 | 1. Dejar marca vacía 2. Continuar | marca "" | No avanza |
| TC-029 | HU-07/AC-07.1 | Cotización al contado | Positivo | EP | Paso 3 | 1. Elegir Contado 2. Finalizar | Contado | Cotización creada; cuotas deshabilitado |
| TC-030 | HU-07/AC-07.1/EC-01 | Tarjeta con 0 cuotas | Límite | BVA | Paso 3 | 1. Tarjeta 2. Cuotas=0 3. Finalizar | 0 | Cotización creada (pago directo) |
| TC-031 | HU-07/AC-07.1/EC-01 | Tarjeta con 1 cuota | Límite | BVA | Paso 3 | Ídem | 1 | Cotización creada (pago directo) |
| TC-032 | HU-07/AC-07.1/EC-01 | Tarjeta con 10 cuotas | Límite | BVA | Paso 3 | Ídem | 10 | Cotización con 10 cuotas sin intereses |
| TC-033 | HU-07/AC-07.2/EC-01 | Listbox no ofrece 11 | Límite | BVA | Paso 3, Tarjeta | 1. Abrir listbox | — | Opciones 0–10 exclusivamente |
| TC-034 | HU-08/AC-08.1 | Resumen de cotización | Positivo | Flujo E2E | Cotización terminada (ABC123, Clásico) | 1. Revisar el resumen | — | Datos de 3 pasos; ID de 6 dígitos; estado Cotizada |
| TC-035 | HU-08/AC-08.2 | ID únicos | Positivo | EP | Sesión activa | 1. Crear 20 cotizaciones 2. Revisar IDs | 20 cot. | Todos de 6 dígitos numéricos y distintos |
| TC-036 | HU-08/AC-08.3 | Ir a Venta vehicular desde el Resumen | Positivo | Flujo E2E | Cotización terminada | 1. Pulsar Ir a Venta vehicular | — | Aparece en primera fila, estado Cotizada, póliza "—" |
| TC-037 | HU-09/AC-09.1 | EMITIR abre emisión | Positivo | Flujo E2E | Cotizada ABC123; ninguna Emitida con esa placa | 1. Pulsar EMITIR | ABC123 | Abre Emisión Paso 1 |
| TC-038 | HU-09/AC-09.2/EC-07 | Bloqueo por placa ya emitida | Negativo | Tabla de Decisión | Cot-A Emitida y Cot-B Cotizada, ambas ABC123 | 1. Pulsar EMITIR en Cot-B | ABC123 | "La placa ya ha sido emitida"; Cot-B sigue Cotizada |
| TC-039 | HU-09/AC-09.4/EC-07 | Cotizaciones hermanas | Negativo | Tabla de Decisión | Cot-A, B, C Cotizadas ABC123 | 1. Emitir Cot-B 2. Pulsar EMITIR en A y en C | ABC123 | A y C siguen Cotizadas y quedan bloqueadas |
| TC-040 | HU-09/AC-09.2/EC-08 | Rechazada bloqueada por placa emitida | Negativo | Tabla de Decisión | Cot-A Rechazada y Cot-B Emitida, ABC123 | 1. Pulsar EMITIR en Cot-A | ABC123 | Bloqueo con mensaje; Cot-A sigue Rechazada |
| TC-041 | HU-09/AC-09.3/EC-16 | No reemitir una Emitida por Atrás | Negativo | Flujo E2E | Emisión contado recién terminada | 1. Pulsar Atrás 2. Reintentar confirmar | — | No genera segunda póliza; el Nº no cambia |
| TC-042 | HU-09/AC-09.1/EC-09 | Doble clic en EMITIR | Negativo | Flujo E2E | Cotizada ABC123 | 1. Doble clic rápido en EMITIR | — | Se abre una sola emisión; sin duplicados |
| TC-043 | HU-10/AC-10.1 | Emisión Paso 1 completa | Positivo | EP | Emisión Paso 1 | 1. Completar campos 2. Continuar | 45879632 / 987654321 / Carlos / Quispe Rojas / 35 | Avanza al Paso 2 |
| TC-044 | HU-10/AC-10.2 | Edad 17 | Límite | BVA | Paso 1 | 1. Edad 17 2. Continuar | 17 | Rechaza |
| TC-045 | HU-10/AC-10.2 | Edad 18 [S-02] | Límite | BVA | Paso 1 | Ídem | 18 | Rechaza según supuesto (confirmar) |
| TC-046 | HU-10/AC-10.2 | Edad 19 | Límite | BVA | Paso 1 | Ídem | 19 | Acepta |
| TC-047 | HU-10/AC-10.2 | Edad 69 | Límite | BVA | Paso 1 | Ídem | 69 | Acepta |
| TC-048 | HU-10/AC-10.2 | Edad 70 [S-02] | Límite | BVA | Paso 1 | Ídem | 70 | Rechaza según supuesto (confirmar) |
| TC-049 | HU-10/AC-10.2 | Edad 71 | Límite | BVA | Paso 1 | Ídem | 71 | Rechaza |
| TC-050 | HU-10/AC-10.3 | DNI de 7 y de 9 dígitos en emisión | Límite | BVA | Paso 1 | 1. Ingresar DNI 2. Continuar (dos veces) | 4587963 y 458796321 | Rechaza ambos |
| TC-051 | HU-10/AC-10.3 | Cada campo obligatorio vacío | Negativo | EP | Paso 1 | 1. Vaciar un campo a la vez (DNI, Número, Nombre, Apellidos, Edad) | Resto completo con TC-043 | No avanza; señala el campo vacío |
| TC-052 | HU-10/AC-10.4 | Precarga de DNI y nombre | Positivo | EP | Cotización con 45879632 / Carlos Quispe Rojas | 1. Pulsar EMITIR | — | DNI y nombre precargados |
| TC-053 | HU-11/AC-11.1 | Emisión al contado | Positivo | Flujo E2E | Cotizada ABC123 en Paso 2 de emisión | 1. Elegir Contado 2. Finalizar | Contado | Estado Emitida de inmediato; Nº de póliza visible; EMITIR oculto |
| TC-054 | HU-11/AC-11.1/RF-20 | Nº de póliza único | Positivo | EP | Dos cotizaciones con placas ABC123 y DEF456 | 1. Emitir ambas al contado | — | Dos Nº de póliza distintos |
| TC-055 | HU-11/AC-11.2 | Herencia de tarjeta | Positivo | EP | Cotización con Tarjeta, 4 cuotas | 1. Llegar al Paso 2 de emisión | — | Tarjeta preseleccionada |
| TC-056 | HU-11/AC-11.2/ALT-07 | Cambiar de Tarjeta a Contado | Positivo | EP | Ídem | 1. Cambiar a Contado 2. Finalizar | Contado | Emitida; póliza visible |
| TC-057 | HU-11/AC-11.2/ALT-07 | Cambiar de Contado a Tarjeta | Positivo | EP | Cotización con Contado | 1. Cambiar a Tarjeta 2. Pagar | Tarjeta 4111111111111111 [S-01] | Pide datos de tarjeta; procesa el pago |
| TC-058 | HU-11/AC-11.3 | Tarjeta aprobada | Positivo | EP | Paso 2 de emisión | 1. Elegir Tarjeta 2. Ingresar datos 3. Pagar | 4111111111111111 / CARLOS QUISPE / 12/28 / 123 [S-01] | Emitida; Nº de póliza visible |
| TC-059 | HU-11/AC-11.3/RNF-02/EC-21 | Datos de tarjeta no visibles | Positivo | EP | TC-058 ejecutado | 1. Revisar Bandeja, detalle y recargar | — | Sin número completo ni CVV |
| TC-060 | HU-11/AC-11.6 | Número de tarjeta de 15 dígitos | Límite | BVA | Paso de tarjeta | 1. Ingresar 15 dígitos 2. Pagar | 411111111111111 | Rechaza validación; no cambia estado |
| TC-061 | HU-11/AC-11.6/EC-11 | Tarjeta vencida | Negativo | EP | Ídem | Ídem | 4111111111111111 / 01/24 / 123 | Rechaza validación |
| TC-062 | HU-11/AC-11.6/EC-12 | CVV de 2 dígitos | Límite | BVA | Ídem | Ídem | CVV 12 | Rechaza validación |
| TC-063 | HU-11/AC-11.4 | Tarjeta rechazada | Negativo | EP | Paso 2 de emisión | 1. Elegir Tarjeta 2. Pagar | 4000000000000002 / CARLOS QUISPE / 12/28 / 123 [S-01] | Estado Rechazada; póliza "—"; EMITIR visible; mensaje comprensible |
| TC-064 | HU-11/AC-11.5/ALT-05 | Reintento aprobado tras rechazo | Positivo | Flujo E2E | Cotización Rechazada | 1. EMITIR 2. Pagar con tarjeta aprobada | 4111111111111111 | Emitida; Nº de póliza único |
| TC-065 | HU-11/AC-11.5/ALT-04 | Rechazos consecutivos sin límite | Negativo | EP | Cotización Rechazada | 1. Rechazar 3 veces seguidas con 4000000000000002 | — | Cada intento permitido; sigue Rechazada y con EMITIR visible |
| TC-066 | HU-11/AC-11.3/EC-09 | Doble clic en Pagar | Negativo | Flujo E2E | Paso de tarjeta con datos válidos | 1. Doble clic rápido en Pagar | Aprobada | Una sola póliza; un solo cobro |
| TC-067 | HU-09/EC-18 | IDOR: cambiar ID de cotización en URL | Negativo | EP | Sesión activa; ID existente 482915 | 1. Abrir emisión 2. Modificar el ID en la URL por 000001 | 000001 | Mensaje de acceso inválido o "no encontrada"; sin datos ajenos ni error 500 |
| TC-068 | HU-05/EC-22 | Manipular precio del plan en la petición | Negativo | EP | Paso 1 con herramienta de red | 1. Interceptar y cambiar prima Básico | 480 → 1 | El resumen mantiene S/ 480 |
| TC-069 | HU-05/EC-19 | XSS en nombre | Negativo | EP | Paso 1 | 1. Ingresar nombre 2. Terminar 3. Ver Bandeja | `<script>alert(1)</script>` | No se ejecuta script; se muestra como texto o se rechaza |
| TC-070 | RNF-03 | Funcionamiento en Chrome actual | Positivo | Flujo E2E | Chrome versión actual | 1. Ejecutar flujo completo de cotización a emisión contado | — | Flujo completo sin errores |

Total: 70 casos. Si lo deseas, genero la exportación CSV para Jira Xray / TestRail.

---

# FASE 3 — Estrategia Risk-Based Testing

## 3.1 Contexto
- **Sistema:** Portal Corredor Vought Seguros, Seguro Vehicular, pago simulado.
- **Restricción:** `[S-09]` 20 horas de QA (no indicada por el PO; el cálculo se reajusta si cambia).
- **Probabilidad (P):** el sistema es nuevo, por lo que la mayoría de módulos parte de P≥3; sube a 4 donde hay reglas cruzadas, estados o lógica nueva (paginación, herencia de pago).

## 3.2 Matriz de priorización

| Orden | Módulo | I | P | R=I×P | Nivel | Horas | Casos asociados | Estrategia | Justificación |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Pago con tarjeta y transiciones de estado | 5 | 4 | 20 | Crítico P1 | 4.0 | TC-058..066 | Exhaustiva + BVA + doble envío + red | Cierra la venta; un estado mal asignado deja pólizas sin cobro o cobros sin póliza. Simulador nuevo, aprobación/rechazo sin definir (S-01). |
| 2 | Regla de placa duplicada (RN-01/02/03/06) | 5 | 4 | 20 | Crítico P1 | 3.0 | TC-037..042 | Tabla de decisión + E2E + concurrencia | Una póliza duplicada es pérdida económica y legal; reglas cruzadas entre varias cotizaciones. |
| 3 | Herencia y cambio de medio de pago / cuotas | 5 | 3 | 15 | Alto P2 | 2.0 | TC-029..033, TC-055..057 | BVA + E2E | Lógica nueva entre Paso 3 y emisión; riesgo de cobrar mal. |
| 4 | Emisión al contado y Nº de póliza único | 5 | 3 | 15 | Alto P2 | 1.5 | TC-053, 054 | E2E + unicidad | Genera el documento de valor; flujo simple. |
| 5 | Seguridad de acceso (login, sesión, IDOR, inyección) | 5 | 3 | 15 | Alto P2 | 2.0 | TC-001..007, 009, 067..069 | Seguridad básica OWASP | Exposición de PII (DNI, nombres); autenticación estándar pero sin sesión con expiración. |
| 6 | Datos de tarjeta (RNF-02) | 5 | 2 | 10 | Alto P2 | 0.5 | TC-059 | Inspección Bandeja, DOM, red | Incumplimiento sería grave, pero el requisito es acotado. |
| 7 | Validación datos del contratante (emisión) | 4 | 3 | 12 | Alto P2 | 1.0 | TC-043..052 | BVA edad/DNI | Error de datos en póliza; reglas definidas con ambigüedad S-02. |
| 8 | Cotización Pasos 1–2 | 4 | 3 | 12 | Alto P2 | 1.0 | TC-017..028 | BVA/EP | Puerta de entrada de datos y de la placa. |
| 9 | Bandeja (orden, paginación, ID único) | 3 | 4 | 12 | Alto P2 | 1.0 | TC-010..015, 034..036 | BVA paginación | Paginación y orden nuevos; si falla hay alternativa operativa. |
| 10 | Mensajes y Chrome (RNF-03/04) | 2 | 3 | 6 | Medio P3 | 1.5 | TC-070 + revisión de mensajes | Happy path + exploratorio acotado | Afecta usabilidad, no el negocio. |
| 11 | Dashboard y navegación | 2 | 2 | 4 | Bajo P4 | 0.5 | TC-008, 016 | Smoke visual | Flujo secundario. |
| 12 | Sesiones exploratorias SBTM (Fase 4) | — | — | — | — | 2.0 | 3 charters de 40 min | Exploratoria | Descubrir lo no previsto en P1/P2. |

> Verificación: 4.0+3.0+2.0+1.5+2.0+0.5+1.0+1.0+1.0+1.5+0.5+2.0 = **20.0 h**. El informe y las evidencias se hacen dentro del tiempo de cada módulo.

## 3.3 Distribución y riesgo residual
- **Esfuerzo P1 + P2:** 4+3+2+1.5+2+0.5+1+1+1 = **16.0 h = 80 %** (rango objetivo 65–80 %).

| Bloque | Horas | % |
|---|---|---|
| P1 + P2 | 16.0 | 80 % |
| P3 | 1.5 | 7.5 % |
| P4 | 0.5 | 2.5 % |
| Exploratoria (3 charters de 40 min) | 2.0 | 10 % |
| **Total** | **20.0** | **100 %** |

- **Riesgo residual:** Dashboard/navegación (smoke), mensajes y Chrome (happy path), concurrencia entre corredores (fuera de alcance), formatos de placa en minúsculas y espacios (solo exploratorio), tarjetas reales o conexión a pasarela (fuera de alcance).

## 3.4 Criterios Go / No-Go
- **GO:** 100 % de los casos P1 ejecutados y aprobados; 0 defectos críticos o bloqueantes abiertos; ≥90 % de aprobación en P2 sin defectos de severidad Alta abiertos; S-01 y S-02 confirmados por el PO.
- **NO-GO:** cualquier fallo abierto en P1 (póliza duplicada, estado incorrecto, cobro sin póliza, exposición de datos de tarjeta), tasa de fallo >10 % en P2, o S-01 sin definir (no se puede verificar aprobación/rechazo).

## 3.5 Mensaje ejecutivo
> Para el Portal Corredor Vought Seguros planificamos 20 h de QA con enfoque en riesgo: 80 % del esfuerzo en pago con tarjeta, regla de placa duplicada, herencia de medio de pago, emisión al contado, seguridad y validaciones. Quedan con cobertura mínima: Dashboard, mensajes y compatibilidad Chrome. Pendiente del PO para iniciar: datos de tarjeta aprobada/rechazada, regla de edad (¿18 válida?) y formato del campo "Número". Sin estos puntos no podemos dar GO a P1.

---

# FASE 4 — Exploratory Testing (SBTM)

## 4.1 Test Charters (40 min cada uno, 2.0 h en total)
- **Charter 01 (40 min):** Explorar el pago con tarjeta y las transiciones Cotizada→Emitida/Rechazada con la persona *"Corredor impaciente con red inestable"* (doble clic, Atrás, recarga, corte de red) para descubrir pólizas duplicadas, estados inconsistentes o cobros sin póliza.
- **Charter 02 (40 min):** Explorar la regla de placa duplicada con cotizaciones hermanas, placas editadas en el Paso 2 y formatos (minúsculas, espacios, `0` vs `O`) para descubrir evasiones de RN-01 o bloqueos incorrectos.
- **Charter 03 (40 min):** Explorar acceso, sesión y datos con la persona *"Usuario malicioso"* (URLs directas, IDs manipulados, inyecciones, Unicode) para descubrir exposición de datos del contratante y errores técnicos visibles.

## 4.2 Hipótesis (SFDPOT)

| ID | Dim. | Hipótesis | Experimento concreto | Señal de fallo |
|---|---|---|---|---|
| HYP-01 | S | Si borro la sesión (cookies/LocalStorage) en medio de la emisión, el pago se procesa sin sesión. | Borrar datos del sitio en el Paso 2 de emisión y pulsar Pagar | Se emite póliza o aparece error 500 en vez de ir a Login |
| HYP-02 | S | La tarjeta queda en el almacenamiento del navegador. | Pagar, abrir DevTools > Application/Network | Número o CVV visibles en LocalStorage, red o DOM |
| HYP-03 | F | Editar la placa en el Paso 2 deja la placa original en la Bandeja o en la regla RN-01. | Cotizar con ABC123, cambiar a XYZ789, emitir otra con XYZ789 | La Bandeja muestra ABC123 o el bloqueo evalúa la placa errónea |
| HYP-04 | F | Una Rechazada con placa ya emitida por otra cotización sí permite emitir. | Cot-A Rechazada, Cot-B Emitida con la misma placa; pulsar EMITIR en A | Se emite una segunda póliza |
| HYP-05 | F | Cambiar Tarjeta→Contado en emisión conserva las cuotas de la cotización. | Cotizar con 6 cuotas, cambiar a Contado y emitir | El resumen o póliza muestran cuotas |
| HYP-06 | F | Rechazos repetidos cambian el Nº de póliza o el ID. | Rechazar 5 veces seguidas | ID cambia o aparece Nº de póliza parcial |
| HYP-07 | D | La edad acepta decimales, negativos o texto. | Ingresar `35.5`, `-1`, `abc`, `0035` | Se acepta o se guarda dato corrupto |
| HYP-08 | D | La placa en minúsculas o con espacios evade el bloqueo. | Emitir ABC123; luego cotizar `abc123` y `" ABC123 "` y pulsar EMITIR | Segunda emisión permitida |
| HYP-09 | D | Unicode rompe pantallas o la Bandeja. | Nombre `Ñuñez O'Connor 🚗` y apellidos de 200 caracteres | Truncado raro, error al guardar o desborde de la tabla |
| HYP-10 | P | La paginación falla a 100%/200% de zoom o ventana angosta. | Zoom 200% con 11 cotizaciones | Controles de página inaccesibles |
| HYP-11 | O | Atrás del navegador tras emitir permite reenviar el pago. | Emitir con tarjeta, Atrás y reenviar | Segundo cobro o segundo Nº de póliza |
| HYP-12 | O | Usar solo teclado impide completar la emisión. | Completar el flujo con Tab/Enter | Foco atrapado o listbox inoperable |
| HYP-13 | T | Cotizaciones del mismo segundo se ordenan al azar. | Crear 3 cotizaciones en menos de 10 segundos | Orden no descendente estable |
| HYP-14 | T | Sesión abierta durante varias horas deja de responder. | Sesión inactiva 60 min y luego emitir | Error técnico o datos perdidos (no hay expiración definida) |
| HYP-15 | O | Dos pestañas emiten la misma cotización. | Abrir EMITIR en dos pestañas y pagar en ambas | Dos pólizas (EC-10) |

## 4.3 Hoja de sesión SBTM (plantilla)
- **ID Sesión:** `SBTM-001` | **Tester:** `[Nombre]` | **Fecha:** `[YYYY-MM-DD]` | **Entorno:** `[URL de QA — pendiente]`
- **Charter:** `[01 / 02 / 03]`
- **Distribución TBS:** Testing `__%` | Bug Investigation `__%` | Setup `__%`

**Notas cronológicas:** `[hora — acción — observación]`

| ID | Tipo (Bug / Duda / UX) | Severidad | Descripción | Pasos de reproducción | Evidencia |
|---|---|---|---|---|---|
| FIND-01 | | | | | `[captura / HAR / consola]` |

**Preguntas / riesgos abiertos:** `[...]`
**Próximos charters sugeridos:** `[...]`
