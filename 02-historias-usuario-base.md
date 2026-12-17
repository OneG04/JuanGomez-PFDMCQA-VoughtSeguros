# Historias de Usuario Base: Portal Corredor Vought Seguros

> Versión base (sin refinar). Sistema: venta de seguros vehiculares de Vought Seguros (aseguradora ficticia). Actor: **Corredor de seguros**.

---

## HU-01: Iniciar sesión

**Como** corredor de seguros
**quiero** iniciar sesión con mi usuario y contraseña
**para** acceder al sistema de ventas.

**Criterios de aceptación**
- Puedo ingresar mi usuario y contraseña.
- Si los datos son correctos, entro al Dashboard.
- Si son incorrectos, el sistema muestra un error.

---

## HU-02: Ver el Dashboard

**Como** corredor de seguros
**quiero** ver un Dashboard al ingresar
**para** acceder rápidamente a las opciones de venta.

**Criterios de aceptación**
- El Dashboard muestra la opción Venta vehicular.
- El Dashboard muestra la opción Nueva cotización.
- Al hacer clic en cada opción, voy a la pantalla correspondiente.

---

## HU-03: Ver la Bandeja de Venta vehicular

**Como** corredor de seguros
**quiero** ver una pantalla con mis cotizaciones y su estado
**para** hacer seguimiento a mis ventas.

**Criterios de aceptación**
- Se muestra una lista con ID, contratante, marca, placa, estado y número de póliza.
- El estado puede ser Cotizada, Emitida o Rechazada.
- El número de póliza se muestra cuando la cotización está emitida.
- Las cotizaciones se muestran de forma ordenada.

---

## HU-04: Iniciar una nueva cotización

**Como** corredor de seguros
**quiero** un botón de Nueva cotización en el Dashboard y en la Bandeja
**para** iniciar una cotización de forma rápida.

**Criterios de aceptación**
- El botón aparece en el Dashboard y en la Bandeja.
- Al hacer clic, voy al primer paso de la cotización.

---

## HU-05: Cotizar - Paso 1 (contratante y plan)

**Como** corredor de seguros
**quiero** ingresar la placa, el DNI y el nombre del contratante y elegir un plan
**para** comenzar la cotización.

**Criterios de aceptación**
- Puedo ingresar placa, DNI y nombre.
- Puedo seleccionar uno de los 3 planes (Básico, Clásico, Premium).
- Cada plan muestra sus beneficios y su costo.
- Si falta algún dato, no puedo avanzar.
- Al continuar, paso al Paso 2.

---

## HU-06: Cotizar - Paso 2 (datos del vehículo)

**Como** corredor de seguros
**quiero** registrar los datos del vehículo
**para** completar la información de la cotización.

**Criterios de aceptación**
- Se muestra la placa y puedo editarla.
- Puedo seleccionar marca y modelo.
- Puedo seleccionar el uso del vehículo.
- Puedo indicar el número de pasajeros.
- Al continuar, paso al Paso 3.

---

## HU-07: Cotizar - Paso 3 (forma de pago)

**Como** corredor de seguros
**quiero** elegir la forma de pago de la cotización
**para** que el cliente conozca cómo pagará.

**Criterios de aceptación**
- Puedo elegir pago al contado o con tarjeta.
- Con tarjeta, puedo elegir cuotas sin intereses, hasta un máximo de 10.
- Al finalizar, se genera la cotización.

---

## HU-08: Ver el resumen de la cotización

**Como** corredor de seguros
**quiero** ver un resumen de la cotización generada
**para** revisarla antes de decidir cómo continuar.

**Criterios de aceptación**
- Se muestra la información ingresada en los 3 pasos.
- Se muestran dos opciones: Continuar a emisión e Ir a Venta vehicular.
- La cotización queda con un ID y estado Cotizada.

---

## HU-09: Emitir desde la Bandeja

**Como** corredor de seguros
**quiero** emitir una cotización desde la Bandeja
**para** convertirla en póliza cuando el cliente confirme.

**Criterios de aceptación**
- Las cotizaciones muestran un botón EMITIR.
- Al hacer clic, voy a la pantalla de emisión.
- Una cotización emitida no muestra el botón EMITIR.
- Una placa ya emitida no puede emitirse otra vez.

---

## HU-10: Emisión - Paso 1 (datos del contratante)

**Como** corredor de seguros
**quiero** completar la información del contratante
**para** registrar los datos de la póliza.

**Criterios de aceptación**
- Puedo completar los datos del contratante.
- Al continuar, paso a la selección del medio de pago.

---

## HU-11: Emisión - Paso 2 (medio de pago)

**Como** corredor de seguros
**quiero** seleccionar el medio de pago y finalizar la emisión
**para** obtener el número de póliza.

**Criterios de aceptación**
- Puedo elegir contado o tarjeta.
- Con contado, la emisión termina y se muestra el número de póliza.
- Con tarjeta, ingreso los datos de la tarjeta.
- Si la tarjeta es aprobada, se muestra el número de póliza y el estado pasa a Emitida.
- Si la tarjeta es rechazada, el estado pasa a Rechazada.
