# language: es
Característica: Cotización de seguro vehicular desde el portal del corredor
  Como corredor de seguros
  Quiero cotizar un seguro vehicular para mi cliente
  Para conocer el plan, la prima y la forma de pago antes de emitir

  # CP-03-WEB-CONTADO | TC de origen: TC-017, TC-034, TC-029, TC-016
  @web @contado @CP-03-WEB-CONTADO
  Escenario: CP-03 Cotizar seguro vehicular al contado (Web)
    Dado que el corredor inició sesión en el portal
    Cuando el corredor inicia una nueva cotización desde el inicio
    Y registra a la contratante "Ana Prueba" con una placa nueva y el plan Clásico
    Y indica un Toyota Corolla de uso particular con 5 pasajeros
    Y elige pagar al contado
    Y finaliza la cotización
    Entonces se muestra el resumen de la cotización como cotizada y sin número de póliza
    Y el resumen detalla a la contratante, el plan Clásico de 960 soles anuales y el vehículo
    Y el resumen indica la forma de pago al contado
    Y se ofrece continuar a la emisión o ir a la bandeja de ventas

  # CP-03-WEB-TARJETA | TC de origen: TC-017, TC-034, TC-030, TC-031, TC-032, TC-016
  @web @tarjeta @CP-03-WEB-TARJETA
  Escenario: CP-03 Cotizar seguro vehicular con tarjeta en cuotas (Web)
    Dado que el corredor inició sesión en el portal
    Cuando el corredor inicia una nueva cotización desde el inicio
    Y registra a la contratante "Ana Prueba" con una placa nueva y el plan Clásico
    Y indica un Toyota Corolla de uso particular con 5 pasajeros
    Y elige pagar con tarjeta en 4 cuotas sin intereses
    Y finaliza la cotización
    Entonces se muestra el resumen de la cotización como cotizada y sin número de póliza
    Y el resumen detalla a la contratante, el plan Clásico de 960 soles anuales y el vehículo
    Y el resumen indica la forma de pago con tarjeta en 4 cuotas sin intereses
    Y se ofrece continuar a la emisión o ir a la bandeja de ventas
