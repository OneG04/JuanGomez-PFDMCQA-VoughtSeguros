# Automatización BDD del Portal Corredor (Vought Seguros)

Cucumber (Gherkin en español) + Playwright + TypeScript. Cubre los 10 casos aprobados en `priorizacion/casos-priorizados.md`
(CP-01 a CP-04, capas WEB y API).

## Requisitos
- Node 18 o superior.
- Desde la raíz del proyecto: `npm install` y `npx playwright install chromium`.

## Variables de entorno
Copie `.env.example` a `.env` y complételo. No suba `.env` al repositorio.

| Variable | Uso |
|---|---|
| `BASE_URL` | URL del portal (por defecto `http://localhost:3000`) |
| `USUARIO`, `CLAVE` | Credenciales del corredor de pruebas. Si la clave contiene `#`, escríbala entre comillas (`CLAVE="..."`), o `dotenv` la cortará |
| `TARJETA_NUMERO`, `TARJETA_TITULAR`, `TARJETA_VENCIMIENTO`, `TARJETA_CVV` | Tarjeta de prueba aprobada. Vencimiento `12/99` para no depender del reloj |
| `HEADED=1` | (opcional) muestra el navegador |

## Ejecución
1. Levante el portal: `node sistema/server.js` (puerto 3000). Opcional: `DATA_FILE=<ruta>` para no tocar `sistema/data.json`.
2. En otra terminal, desde la raíz:

```
npm test                                   # todo (en serie, un solo worker)
npx cucumber-js --tags "@web"              # solo capa web
npx cucumber-js --tags "@api"              # solo capa API
npx cucumber-js --tags "@contado"          # solo pago al contado
npx cucumber-js --tags "@tarjeta"          # solo pago con tarjeta
npx cucumber-js --tags "@CP-01-WEB-TARJETA" # un caso concreto por su ID
npx cucumber-js --tags "@web and @tarjeta" # combinaciones
```
Etiquetas disponibles: `@web`, `@api`, `@contado`, `@tarjeta` y una por caso (`@CP-01-WEB-TARJETA`, `@CP-01-API-TARJETA`,
`@CP-02-WEB-CONTADO`, `@CP-02-API-CONTADO`, `@CP-03-WEB-CONTADO`, `@CP-03-WEB-TARJETA`, `@CP-03-API-CONTADO`,
`@CP-03-API-TARJETA`, `@CP-04-WEB`, `@CP-04-API`). CP-04 no lleva etiqueta de medio de pago: la bandeja no lo procesa.

## Cómo leer el reporte
- `reports/cucumber.html`: reporte para negocio. Cada escenario muestra sus pasos en español y si pasó o falló.
- `reports/cucumber.json`: mismo resultado en JSON (para integrar con otras herramientas).
- `reports/evidencias/`: solo ante un fallo, captura de pantalla `.png` y traza de Playwright `.zip`
  (se abre con `npx playwright show-trace <archivo>.zip`).

## Diseño
- `features/web` y `features/api`: un escenario por caso, redactado en lenguaje de negocio; cada uno referencia su ID y los TC de origen en un comentario.
- `steps/web` usa el navegador con Page Objects (`pages/`); `steps/api` usa el `request` de Playwright (`support/api-cliente.ts`). Un escenario pertenece a una sola capa.
- Excepción aprobada (hallazgo 1 del archivo de casos): los escenarios WEB de CP-01, CP-02 y CP-04 preparan sus cotizaciones por API como datos de apoyo; eso no se verifica.
- Datos únicos: cada escenario genera sus placas aleatorias de 6 caracteres (`support/datos.ts`); no se usa `/api/test/reset`.
- Aislamiento: navegador y contexto se crean en `Before` y se cierran en `After`. Sin reintentos automáticos.
- Seguridad: usuario, clave y tarjeta solo salen de variables de entorno. Durante el ingreso y envío de la tarjeta la traza se pausa para que sus datos no queden registrados.
- Ejecutar siempre en serie: hay un único corredor y una única bandeja compartida. Cinco intentos de login fallidos bloquean al usuario 60 s.
