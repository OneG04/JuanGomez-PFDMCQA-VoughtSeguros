# JuanGomez-PFDMC-VoughtSeguros

Proyecto final de la **Especialización en QA & Testing Engineering con IA - Edición 2** (PFDMC) · **Alumno:** Juan Gómez

Aseguramiento de calidad con IA del **Portal Corredor de Vought Seguros**, un portal web para que los corredores coticen y emitan pólizas de seguro vehicular. Vought Seguros es una aseguradora ficticia y el sistema es un entorno de pruebas construido para este proyecto.

> Caso de negocio completo: [`00-caso-de-negocio.md`](00-caso-de-negocio.md)

## Objetivo

Entregar a negocio una decisión **GO / NO-GO** basada en evidencia, usando IA (skills y agentes de Claude) para:

1. Auditar las Historias de Usuario y eliminar ambigüedades antes de probar.
2. Priorizar las pruebas según el riesgo (Risk-Based Testing).
3. Ejecutar los casos de prueba y documentar evidencia por caso.
4. Descubrir con pruebas exploratorias (SBTM) los defectos que los casos formales no cubren.
5. Automatizar los casos críticos con BDD.

## Resultado de la ejecución

| Indicador | Resultado |
|---|---|
| Casos ejecutados | 81 (54 API/HTTP y 27 interfaz) |
| Aprobados / Fallidos | 81 / 0 |
| Prioridad P1 | 19/19 aprobados |
| Hallazgos exploratorios | 7 (1 Alta, 4 Media, 2 Baja), todos corregidos y reverificados |
| Dictamen | **GO condicionado** (solo para el sistema de pruebas) |

El 100 % de éxito demuestra coherencia con los requerimientos, no ausencia de defectos en un sistema independiente: el sistema se construyó a partir de los mismos requerimientos que originaron los casos. Condiciones y limitaciones completas en [`resultados_qa/reporte_ejecucion_casos.md`](resultados_qa/reporte_ejecucion_casos.md).

## Alcance del sistema

- **Dentro:** login, dashboard, bandeja de venta vehicular, cotización en 3 pasos, emisión en 2 pasos con pago simulado (contado y tarjeta), y validaciones básicas de seguridad y usabilidad.
- **Fuera:** otros ramos, pagos reales y concurrencia entre varios corredores.

## Estructura del repositorio

| Ruta | Contenido |
|---|---|
| `00-caso-de-negocio.md` | Caso de negocio, alcance y criterio de éxito |
| `01-requerimientos.md` | Requerimientos del sistema |
| `02-historias-usuario-base.md` | Historias de Usuario base |
| `03-auditoria-fase1.md` | Auditoría de las historias (INVEST, ambigüedades, edge cases) |
| `04-diseno-pruebas-fases-2-a-4.md` | Casos de prueba, estrategia basada en riesgos y charters exploratorios |
| `05-requerimientos-ajustados.md` | Requerimientos ajustados tras la auditoría |
| `06-historias-usuario-refinadas.md` | Historias de Usuario refinadas |
| `sistema/` | Portal Corredor (servidor Node sin dependencias + páginas HTML) |
| `pruebas/` | Scripts de ejecución API, exploratorias y generación de reportes |
| `resultados_qa/` | Reporte de ejecución, evidencias por caso (`TC-001` a `TC-081`) y sesiones exploratorias |
| `priorizacion/` | Casos críticos priorizados para automatizar |
| `automatizacion/` | Suite BDD: Cucumber (Gherkin en español) + Playwright + TypeScript. Ver su [README](automatizacion/README.md) |
| `monitoreo/` | Casos seleccionados para seguimiento |
| `.claude/agents/`, `borrador-agentes/` | Agentes de QA usados en el proyecto |

## Flujo de trabajo con IA

```
Requerimientos + HU base
  → Auditoría de HU (INVEST, edge cases)
  → HU refinadas + casos de prueba
  → Estrategia basada en riesgos (I × P)
  → Exploratorias SBTM
  → Ejecución con evidencias
  → Reporte + presentación ejecutiva
  → Priorización y automatización BDD
```

## Cómo ejecutarlo

Requisito: **Node 18 o superior**.

```powershell
npm install
npx playwright install chromium
```

Copie `.env.example` a `.env` y complete las credenciales del corredor de pruebas (el archivo `.env` no se sube al repositorio):

```powershell
Copy-Item .env.example .env
```

Levante el portal (puerto 3000):

```powershell
npm run sistema
```

En otra terminal, ejecute la suite automatizada:

```powershell
npm test
```

Para ejecutar por capa o medio de pago: `npm run test:web`, `npm run test:api`, `npm run test:contado`, `npm run test:tarjeta`. El reporte queda en `reports/cucumber.html`. Los detalles de etiquetas, diseño y variables de entorno están en [`automatizacion/README.md`](automatizacion/README.md).

> Ejecute siempre en serie: hay un único corredor y una única bandeja compartida. Cinco intentos de login fallidos bloquean al usuario 60 s.

## Entregables del curso

1. Presentación ejecutiva (PPT) con enfoque ejecutivo y técnico
2. Lista de requerimientos: [`01-requerimientos.md`](01-requerimientos.md) y [`05-requerimientos-ajustados.md`](05-requerimientos-ajustados.md)
3. Historias de Usuario base: [`02-historias-usuario-base.md`](02-historias-usuario-base.md)
4. Historias de Usuario refinadas: [`06-historias-usuario-refinadas.md`](06-historias-usuario-refinadas.md)
5. Reporte completo de ejecución: [`resultados_qa/reporte_ejecucion_casos.md`](resultados_qa/reporte_ejecucion_casos.md)

## Tecnologías

Node.js · Playwright · Cucumber (Gherkin) · TypeScript · Claude (skills y agentes de QA)
