# SBTM-002 — Charter 02: Regla de placa duplicada y formatos

- **Tester:** Claude (ejecución asistida) · **Fecha:** 2026-12-09 · **Entorno:** http://localhost:3055 (HTTP)
- **Charter:** Explorar la regla de placa duplicada con cotizaciones hermanas, placas editadas en el Paso 2 / emisión y formatos (minúsculas, espacios, `0` vs `O`) para descubrir evasiones de RN-01 o bloqueos incorrectos.
- **Time-box / TBS:** diseñado para 40 min; ejecución automatizada y asistida, sin cronometraje ni TBS. Cobertura: 4 hipótesis.
- **Evidencia:** `pruebas/exploratorias-api-results.json` (claves `HYP03`, `HYP08`, `HYP13`).

## Hipótesis ejecutadas
| ID | Experimento | Resultado |
|---|---|---|
| HYP-03 | Cotizar `AAA111`; existe una Emitida `ZZZ999`; emitir `AAA111` cambiando la placa a `ZZZ999` | **FALLA** → FIND-02. Responde 409 "La placa ya ha sido emitida" (correcto), pero **la cotización queda con la placa `ZZZ999`** aunque no se emitió. |
| HYP-04 | Cot-A Rechazada y Cot-B Emitida con la misma placa; EMITIR en A | **No falla** (ver TC-040): bloquea y A sigue Rechazada. |
| HYP-08 | Con `ABC123` emitida, cotizar `abc123`, `" ABC123 "`, `"ABC123\n"`, `ABC 123`, `ÁBC123`, `ＡＢＣ123` (ancho completo), `ABCI23`, `ABC0O3` | **No falla.** Minúsculas, espacios laterales y salto de línea se normalizan a `ABC123` y se bloquean (409). Con espacio interno, tilde o ancho completo se rechaza al cotizar (400). `ABCI23` y `ABC0O3` son placas distintas y no se bloquean (correcto). |
| HYP-13 | 5 cotizaciones en el mismo segundo (paralelo y secuencial) | **No falla.** Orden descendente estable por secuencia de creación. |

## Hallazgos
| ID | Tipo | Severidad | Descripción | Pasos de reproducción | Evidencia |
|---|---|---|---|---|---|
| **FIND-02** | Bug | **Media** | Un intento de emisión **bloqueado** por RN-01 modifica la cotización: se sobrescribe la placa con la enviada en la emisión (RN-07) antes de validar la regla y se guarda. La cotización queda Cotizada pero con datos que el corredor no confirmó, y duplica una placa ya emitida en la Bandeja. | 1. Crear y emitir una cotización `ZZZ999`. 2. Crear cotización `AAA111`. 3. `POST /api/cotizaciones/<id>/emitir` con `placa:"ZZZ999"`. 4. Respuesta 409; `GET /api/cotizaciones/<id>` devuelve `placa:"ZZZ999"`. | `HYP03: {http:409, placaAntes:"AAA111", placaDespues:"ZZZ999", estado:"Cotizada"}`. Causa: `server.js` asigna `c.placa` antes de `placaEmitidaPorOtra()` y llama a `save()`. |

## Preguntas / riesgos abiertos
- ¿La placa se puede cambiar en la emisión? El PO dijo que la placa vigente en emisión es la oficial; no definió si un intento fallido debe conservar el cambio (se asume que no).

## Próximos charters sugeridos
- Cadena larga de placas editadas entre cotizaciones hermanas (A→B→C) tras corregir FIND-02.

---
**Actualización posterior a la corrección:** FIND-02 corregido y reverificado con TC-071.
**Estado final de la sesión:** todos los hallazgos de este charter están corregidos; la corrida completa (81 casos) pasó.
