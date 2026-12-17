# language: es
Característica: Emisión de pólizas desde el portal del corredor
  Como corredor de seguros
  Quiero emitir la póliza de una cotización
  Para cerrar la venta y obtener el número de póliza

  # CP-01-WEB-TARJETA | TC de origen: TC-058, TC-055, TC-043, TC-052, TC-037
  @web @tarjeta @CP-01-WEB-TARJETA
  Escenario: CP-01 Emitir póliza con tarjeta (Web)
    Dado que el corredor inició sesión en el portal
    Y que existe una cotización pendiente de emisión con pago en tarjeta en 4 cuotas
    Cuando el corredor elige emitir esa cotización desde la bandeja de ventas
    Y el formulario muestra precargados el DNI, el nombre y la placa de la cotización
    Y el corredor completa el celular, el nombre, los apellidos y la edad del contratante
    Y el medio de pago heredado de la cotización es tarjeta en 4 cuotas
    Y el corredor paga con una tarjeta válida de prueba y emite la póliza
    Entonces el sistema confirma que la póliza fue emitida
    Y se muestra un número de póliza
    Y el detalle indica estado emitida, la cotización, la placa y el pago con tarjeta sin almacenar sus datos
    Y los datos de la tarjeta no quedan en pantalla
    Cuando el corredor vuelve a la bandeja de ventas
    Entonces la bandeja muestra la cotización como emitida con el mismo número de póliza y sin opción de emitir

  # CP-02-WEB-CONTADO | TC de origen: TC-053, TC-043, TC-052, TC-037
  @web @contado @CP-02-WEB-CONTADO
  Escenario: CP-02 Emitir póliza al contado (Web)
    Dado que el corredor inició sesión en el portal
    Y que existe una cotización pendiente de emisión al contado
    Cuando el corredor elige emitir esa cotización desde la bandeja de ventas
    Y el formulario muestra precargados el DNI, el nombre y la placa de la cotización
    Y el corredor completa el celular, el nombre, los apellidos y la edad del contratante
    Y el medio de pago heredado de la cotización es contado
    Y el corredor emite la póliza
    Entonces el sistema confirma que la póliza fue emitida
    Y se muestra un número de póliza
    Y el detalle indica estado emitida, la cotización, la placa y el pago al contado
    Cuando el corredor vuelve a la bandeja de ventas
    Entonces la bandeja muestra la cotización como emitida con el mismo número de póliza y sin opción de emitir
