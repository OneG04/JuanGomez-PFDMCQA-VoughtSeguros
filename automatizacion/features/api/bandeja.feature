# language: es
Característica: Consulta de cotizaciones en la bandeja por el servicio del portal
  Como sistema consumidor del portal
  Quiero listar las cotizaciones del corredor
  Para conocer su estado y número de póliza, de la más reciente a la más antigua

  # CP-04-API | TC de origen: TC-010, TC-011, TC-015, TC-036
  # El medio de pago no aplica: la bandeja no lo muestra ni lo procesa.
  @api @CP-04-API
  Escenario: CP-04 Consultar cotizaciones en la bandeja de ventas (API)
    Dado que el corredor está autenticado en el sistema
    Y que se registra y emite una cotización al contado
    Y que después se registra otra cotización sin emitir
    Cuando se consulta la bandeja de ventas
    Entonces la bandeja responde con una página de hasta 10 cotizaciones y al menos 2 en total
    Y la cotización pendiente figura como cotizada y sin número de póliza
    Y la cotización emitida figura como emitida y con su número de póliza
    Y la cotización pendiente se lista antes que la emitida
