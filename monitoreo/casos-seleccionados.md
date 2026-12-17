# Casos seleccionados para monitoreo sintético (PENDIENTE_APROBACION)

Generado 2026-12-10. De 70 casos de la matriz se seleccionan 2.

| ID | Flujo | Capa | Score | Motivo de inclusión | Riesgo de repetibilidad |
|---|---|---|---|---|---|
| MON-01 | Login -> Cotizar (Tarjeta, 4 cuotas) -> Resumen -> Emisión con tarjeta aprobada -> Póliza -> Bandeja | UI+API | 20 (5x4) | Falla si cae login, catálogo, cotización, validación/emisión, simulador de pago o listado. Es la señal de "no se puede vender". | Medio. Crea 1 cotización y 1 póliza Emitida por ejecución, sin limpieza posible (H-01). Placa única `M` + 5 base36 aleatorios; contratante `MON ... SYNTH`; vencimiento `12/99` para no depender del reloj. |
| MON-02 | Login -> Dashboard -> Venta vehicular (listado) -> Cerrar sesión | UI+API | 15 (5x3) | Smoke rápido de login, sesión, Dashboard y API de listado. Aísla fallos de acceso de los de MON-01. | Ninguno. Solo lectura; no depende del contenido de la Bandeja. |

Prioridad de ejecución sugerida: MON-02 cada 1-5 min; MON-01 cada 15 min o más (por crecimiento de datos).

## Descartados (por motivo)

- **Negativos (validación, error esperado):** TC-002, 003, 004, 006, 025, 028, 038, 039, 040, 041, 042, 051, 061, 063, 065, 066.
- **Valores límite (BVA):** TC-012 a 014, 018, 019, 021, 022, 026, 030 a 033, 044 a 050, 060, 062.
- **Seguridad:** TC-007, 067, 068, 069 (y TC-006, 059 como inspección).
- **Equivalentes o redundantes con MON-01/02:** TC-001, 008, 009, 010 (absorbidos en MON-02); TC-016, 027, 029, 053, 056, 057, 070 (misma API/flujo, solo cambia dato o medio de pago); TC-017, 024, 034, 036, 037, 043, 052, 055, 058 (pasos de MON-01).
- **Sin señal de caída, estáticos o dependientes de datos no controlables:** TC-005, 011, 015, 035, 054, 064.

## Hallazgos

- **H-01:** No hay purga de datos. `/api/test/reset` borra todo y solo con `TEST_MODE=1`. data.json crece con cada póliza.
- **H-02:** Solo existe `corredor01` (hardcodeado). No hay usuario de monitoreo dedicado. 5 logins fallidos bloquean 60 s incluso con clave correcta; nunca usar claves erróneas ni correr MON-01 y MON-02 en paralelo.
- **H-03:** La placa de 6 caracteres solo permite un prefijo de 1 carácter (`M`); la marca identificable real es el contratante.
- **H-04:** La tarjeta aprobada depende del supuesto S-01, aún sin confirmar por el PO.
- **H-05:** Emisión al contado (TC-053) queda sin monitor propio; se puede añadir un MON-03 si se desea.
- **H-06:** Sin health check ni caso de recursos estáticos.
- **H-07:** La evidencia menciona TC-078, que no está en la matriz de 70 casos; revisar si hay una matriz más reciente. Sin casos inestables en la evidencia revisada.

Lista lista para revisión. Cuando la apruebes, invoca a `qa-automatizador-playwright-v1`. Para aprobar, cambia `estado` a `APROBADO` en `monitoreo/casos-seleccionados.json`.
