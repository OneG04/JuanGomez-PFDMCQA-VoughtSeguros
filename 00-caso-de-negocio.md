# Caso de negocio — Portal Corredor Vought Seguros

**Empresa:** Vought Seguros (aseguradora ficticia) · **Ramo:** Seguro Vehicular · **Canal:** corredores de seguros

## Contexto
Vought Seguros vende sus pólizas vehiculares a través de corredores. Hoy el corredor necesita un portal web propio para cotizar y emitir pólizas para sus clientes (los contratantes), que no acceden al sistema. El portal es el punto donde se concreta la venta: cada cotización que se pierde o se emite mal es una venta perdida o un problema con el cliente.

## Problema
El portal nuevo maneja dinero y datos personales. Un fallo puede causar:
- **Emisiones duplicadas o incorrectas**, por ejemplo cobrar dos veces con un doble clic o emitir dos pólizas para la misma placa.
- **Cobros inconsistentes**, por ejemplo una póliza emitida sin pago aprobado, o un pago aprobado sin póliza visible.
- **Fuga o exposición de datos** del contratante y de la tarjeta.
- **Pérdida de ventas** si el flujo de cotización y emisión confunde al corredor o falla ante un corte de red.

## Objetivo
Dar a Vought Seguros una decisión de salida (GO / NO-GO) basada en evidencia sobre el Portal Corredor, usando IA bajo el modelo Human in the loop (la IA propone, una persona decide y aprueba) para acelerar el trabajo de QA sin perder rigor:
1. Auditar las Historias de Usuario y eliminar ambigüedades antes de probar.
2. Priorizar las pruebas según el riesgo de negocio, porque el tiempo no alcanza para probar todo con la misma profundidad.
3. Ejecutar los casos de prueba y mostrar resultados con evidencia.
4. Descubrir con pruebas exploratorias los defectos que los casos formales no cubren.
5. Automatizar los casos críticos con Playwright para poder repetirlos sin esfuerzo.

## Alcance
- **Dentro:** acceso (login), dashboard, bandeja de venta vehicular, cotización en 3 pasos, emisión en 2 pasos con pago simulado, y validaciones básicas de seguridad y usabilidad.
- **Fuera:** otros ramos de seguro, pagos reales, y concurrencia entre varios corredores.

## Beneficio esperado
- **Menos riesgo en producción:** los defectos críticos (pagos, duplicados, datos) se encuentran y se corrigen antes de salir.
- **Mejor uso del tiempo de QA:** el esfuerzo se concentra donde más duele un fallo (casos P1 y P2).
- **Requisitos más claros:** las Historias de Usuario refinadas reducen el retrabajo de desarrollo.
- **Decisión informada:** negocio recibe un resumen ejecutivo y un dictamen con condiciones, no solo una lista de pruebas.

## Criterio de éxito
- Todos los casos de prioridad P1 aprobados y ningún defecto abierto en el flujo de pago y emisión.
- Cada requerimiento con al menos un caso de prueba trazable y con evidencia.
- Dictamen GO / NO-GO con los supuestos y las limitaciones declarados.
