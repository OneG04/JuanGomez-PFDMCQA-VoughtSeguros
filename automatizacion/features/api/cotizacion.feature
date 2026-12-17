# language: es
Característica: Cotización de seguro vehicular por el servicio del portal
  Como sistema consumidor del portal
  Quiero registrar cotizaciones de seguro vehicular
  Para conocer plan, prima y forma de pago sin usar la pantalla

  # CP-03-API-CONTADO | TC de origen: TC-017, TC-034, TC-029, TC-016
  @api @contado @CP-03-API-CONTADO
  Escenario: CP-03 Cotizar seguro vehicular al contado (API)
    Dado que el corredor está autenticado en el sistema
    Cuando se solicita la cotización de un seguro vehicular pagado al contado
    Entonces el sistema registra la cotización como cotizada, sin póliza, con prima anual de 960 soles y pago al contado
    Y al consultarla se obtienen los mismos datos con pago al contado

  # CP-03-API-TARJETA | TC de origen: TC-017, TC-034, TC-030, TC-031, TC-032, TC-016
  @api @tarjeta @CP-03-API-TARJETA
  Escenario: CP-03 Cotizar seguro vehicular con tarjeta en cuotas (API)
    Dado que el corredor está autenticado en el sistema
    Cuando se solicita la cotización de un seguro vehicular pagado con tarjeta en 4 cuotas sin intereses
    Entonces el sistema registra la cotización como cotizada, sin póliza, con prima anual de 960 soles y pago con tarjeta en 4 cuotas
    Y al consultarla se obtienen los mismos datos con pago con tarjeta en 4 cuotas
