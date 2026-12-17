# language: es
Característica: Consulta de cotizaciones en la bandeja de ventas
  Como corredor de seguros
  Quiero ver mis cotizaciones con su estado y número de póliza
  Para saber cuáles puedo emitir y cuáles ya están emitidas

  # CP-04-WEB | TC de origen: TC-010, TC-011, TC-015, TC-036
  # El medio de pago no aplica: la bandeja no lo muestra ni lo procesa.
  @web @CP-04-WEB
  Escenario: CP-04 Consultar cotizaciones en la bandeja de ventas (Web)
    Dado que el corredor inició sesión en el portal
    Y que existe una cotización ya emitida al contado
    Y que después se registró otra cotización pendiente de emisión
    Cuando el corredor abre la bandeja de ventas desde el inicio
    Entonces la bandeja muestra las columnas ID, Contratante, Marca, Placa, Estado, Nº de póliza y Acción
    Y la cotización pendiente figura como cotizada, sin número de póliza y con opción de emitir
    Y la cotización emitida figura como emitida, con su número de póliza y sin opción de emitir
    Y la cotización pendiente aparece antes que la emitida
