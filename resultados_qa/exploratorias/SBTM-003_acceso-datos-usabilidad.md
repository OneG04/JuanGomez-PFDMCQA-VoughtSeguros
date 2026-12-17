# SBTM-003 — Charter 03: Acceso, sesión, datos y usabilidad

- **Tester:** Claude (ejecución asistida) · **Fecha:** 2026-12-09 · **Entorno:** http://localhost:3055 (HTTP + Chrome integrado con iframes de 500 y 375 px)
- **Charter:** Explorar acceso, sesión y datos con la persona *"Usuario malicioso"* y *"Usuario de teclado / pantalla pequeña"* para descubrir exposición de datos del contratante, errores técnicos visibles y barreras de uso.
- **Time-box / TBS:** diseñado para 40 min; ejecución automatizada y asistida, sin cronometraje ni TBS. Cobertura: 5 hipótesis + robustez del servidor.
- **Evidencia:** `pruebas/exploratorias-api-results.json` (`HYP07`, `HYP09`, `CH03`) y resultados del navegador transcritos abajo.

## Hipótesis ejecutadas
| ID | Experimento | Resultado |
|---|---|---|
| HYP-07 | Edad: `35.5`, `-1`, `abc`, `0035`, `" 35 "`, `+35`, `3e1`, vacío, `１９` (ancho completo), `null`, `true`, `[35]` | **Parcial.** Todo se rechaza salvo `"0035"` y `" 35 "`, que se aceptan y se guardan como 35 → FIND-05 (Baja). |
| HYP-09 | Nombre con `Ñuñez O'Connor 🚗`, 80/81/200 caracteres, solo espacios, carácter NUL | Unicode y emoji OK; 80 acepta y 81+ rechaza (correcto); solo espacios rechaza. **Acepta un carácter NUL** (`Ana\u0000Soto`) → FIND-05. No se revisó el desborde visual de un nombre de 80 caracteres. |
| HYP-10 | Ancho de 500 px (≈ zoom 200 %) y 375 px (móvil) | **FALLA parcial** → FIND-04. Paginación visible a 375 px (correcto). |
| HYP-12 | Completar el flujo solo con teclado | **FALLA** → FIND-03 y FIND-04. |
| HYP-14 | Sesión abierta 60 min | **No ejecutada:** no hay expiración de sesión por requerimiento (solo cierre manual) y la espera no aporta información con este diseño. |
| — | Robustez: JSON inválido, cuerpo `null`/`[]`, tipos raros, `page=0/-3/abc/999`, path traversal en `/static`, método DELETE, ID malformado | Sin errores 500 ni trazas: 400/404 correctos. `page=999` devuelve una página vacía con HTTP 200. |
| — | 60 intentos de login fallidos seguidos | **Sin límite ni demora** (60 intentos en 75 ms; el login válido funciona después) → FIND-06. |
| — | Revisión de endpoints | `POST /api/test/reset` borra todas las cotizaciones con cualquier sesión → FIND-07. |

## Hallazgos
| ID | Tipo | Severidad | Descripción | Pasos de reproducción | Evidencia |
|---|---|---|---|---|---|
| **FIND-03** | Bug (accesibilidad) | **Media** | Las tarjetas de plan reciben foco (`tabindex=0`) pero **Enter y Espacio no las seleccionan** (solo hay manejador de clic). Un usuario de teclado no puede elegir plan y por tanto no puede completar el Paso 1. Además no tienen `role` ni estado seleccionado para lectores de pantalla. | 1. Abrir `/cotizar`. 2. Tab hasta un plan. 3. Enter o Espacio. 4. El plan no queda seleccionado. | `planConTeclado: {recibeFoco:true, seleccionadoTrasEnterYEspacio:false, role:null}` |
| **FIND-04** | UX | **Baja** | (a) Enter en los campos del asistente no avanza de paso (los pasos no son formularios). (b) `/ventas` genera scroll horizontal desde 500 px (tabla de 568 px) y `/cotizar` a 375 px (planes en 3 columnas fijas). | Abrir las pantallas con ancho de ventana de 500 y 375 px. | `viewport: {"/ventas@500px": scrollWidth 568 > 497, "/cotizar@375px": 421 > 357}` |
| **FIND-05** | Bug (validación) | **Baja** | Edad `"0035"` y `" 35 "` se aceptan; el nombre acepta el carácter NUL. Los formatos no están definidos por el PO. | `POST /emitir` con `edad:"0035"`; `POST /api/cotizaciones` con `nombre:"Ana\u0000Soto"`. | `HYP07 "0035": 200 (edad guardada=35)`; `HYP09 nul: 201` |
| **FIND-06** | Duda / riesgo | **Media** | No hay bloqueo, demora ni captcha ante intentos de login repetidos. El requerimiento no lo exige (EC-20). | 60 `POST /api/login` con clave errónea seguidos. | `ultimoHTTP:401, loginValidoLuego:200, ms:75` |
| **FIND-07** | Riesgo | **Media** | El endpoint utilitario `POST /api/test/reset` está disponible para cualquier sesión y borra todos los datos. Solo debe existir en el entorno de pruebas. | Sesión activa → `POST /api/test/reset`. | Código en `sistema/server.js`. |

## Preguntas / riesgos abiertos
- ¿Hay requisito de accesibilidad (WCAG) o de uso en móvil? Define si FIND-03 y FIND-04 son defectos o mejoras.
- ¿Se desea límite de intentos de login? (FIND-06).
- ¿Formato exacto de la edad (¿solo dígitos sin ceros a la izquierda?) y caracteres permitidos en nombres?
- Tampoco se probó el desborde visual de nombres largos en la Bandeja.

## Próximos charters sugeridos
- Navegación completa solo con teclado tras corregir FIND-03 (orden de foco, lectores de pantalla).
- Pruebas con 2 corredores (IDOR real) cuando exista más de un usuario.

---
**Actualización posterior a la corrección:** FIND-03 corregido (TC-072), FIND-06 corregido (TC-075, TC-076, TC-078) y FIND-07 corregido (TC-077), FIND-04 corregido (TC-080, TC-081) y FIND-05 corregido (TC-079). No queda ningún hallazgo abierto.
**Estado final de la sesión:** FIND-03 a FIND-07 corregidos y reverificados; la corrida completa (81 casos) pasó. Hipótesis HYP-14 (sesión de 60 min) sigue sin ejecutarse por no existir expiración de sesión.
