# language: es
Característica: Emisión de pólizas por el servicio del portal
  Como sistema consumidor del portal
  Quiero emitir la póliza de una cotización
  Para obtener el número de póliza sin usar la pantalla

  # CP-01-API-TARJETA | TC de origen: TC-058, TC-055, TC-043, TC-052, TC-037
  @api @tarjeta @CP-01-API-TARJETA
  Escenario: CP-01 Emitir póliza con tarjeta (API)
    Dado que el corredor está autenticado en el sistema
    Y que se registra una cotización con pago en tarjeta en 4 cuotas
    Cuando se verifica que la cotización puede emitirse
    Y se solicita la emisión de la póliza con una tarjeta válida de prueba
    Entonces el sistema confirma la emisión de la póliza
    Y la póliza queda emitida con un número de póliza asignado y el pago con tarjeta en 4 cuotas
    Y las respuestas no exponen los datos de la tarjeta
    Y al consultar la cotización figura como emitida con el mismo número de póliza

  # CP-02-API-CONTADO | TC de origen: TC-053, TC-043, TC-052, TC-037
  @api @contado @CP-02-API-CONTADO
  Escenario: CP-02 Emitir póliza al contado (API)
    Dado que el corredor está autenticado en el sistema
    Y que se registra una cotización al contado
    Cuando se verifica que la cotización puede emitirse
    Y se solicita la emisión de la póliza al contado
    Entonces el sistema confirma la emisión de la póliza
    Y la póliza queda emitida con un número de póliza asignado y el pago al contado
    Y al consultar la cotización figura como emitida con el mismo número de póliza
