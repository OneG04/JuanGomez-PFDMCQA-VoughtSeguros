import { Then, When } from '@cucumber/cucumber';
import { expect } from '../../support/expect';
import * as path from 'path';
import { BandejaPage } from '../../pages/Bandeja.page';
import { EmitirPage } from '../../pages/Emitir.page';
import { config, CONTRATANTE, CUOTAS_TARJETA } from '../../support/datos';
import { MundoVought } from '../../support/world';

When('el formulario muestra precargados el DNI, el nombre y la placa de la cotización', async function (this: MundoVought) {
  const p = new EmitirPage(this.pagina);
  await p.esperarPaso1();
  await p.verificarPrecarga(CONTRATANTE.dni, CONTRATANTE.nombreCompleto, this.placa);
});

When('el corredor completa el celular, el nombre, los apellidos y la edad del contratante', async function (this: MundoVought) {
  await new EmitirPage(this.pagina).completarContratante(CONTRATANTE.numero, CONTRATANTE.nombre, CONTRATANTE.apellidos, CONTRATANTE.edad);
});

When(/^el medio de pago heredado de la cotización es (tarjeta en 4 cuotas|contado)$/, async function (this: MundoVought, medio: string) {
  const p = new EmitirPage(this.pagina);
  if (medio === 'contado') await p.verificarMedio('Contado');
  else await p.verificarMedio('Tarjeta', CUOTAS_TARJETA);
});

When('el corredor emite la póliza', async function (this: MundoVought) {
  await new EmitirPage(this.pagina).emitir();
});

/**
 * Los datos de la tarjeta se escriben y se envian dentro de un mismo paso, y la traza se pausa
 * mientras estan en pantalla para que nunca queden registrados en la evidencia.
 */
When('el corredor paga con una tarjeta válida de prueba y emite la póliza', async function (this: MundoVought) {
  const tracing = this.context!.tracing;
  const previa = path.join(process.cwd(), 'reports', 'evidencias', `previa-${this.placa}.zip`);
  await tracing.stopChunk({ path: previa });
  this.trazaPrevia = previa;
  try {
    const p = new EmitirPage(this.pagina);
    await p.llenarTarjeta(config.tarjeta);
    await p.emitir();
    await expect(this.pagina.getByRole('heading', { name: 'Póliza emitida correctamente' })).toBeVisible();
    await p.verificarTarjetaVacia();
  } finally {
    await tracing.startChunk();
  }
});

Then('el sistema confirma que la póliza fue emitida', async function (this: MundoVought) {
  await new EmitirPage(this.pagina).verificarEmitida();
});

Then('se muestra un número de póliza', async function (this: MundoVought) {
  this.poliza = await new EmitirPage(this.pagina).numeroPoliza();
});

Then(/^el detalle indica estado emitida, la cotización, la placa y el pago (con tarjeta sin almacenar sus datos|al contado)$/, async function (this: MundoVought, pago: string) {
  const d = await new EmitirPage(this.pagina).detalle();
  expect(d['Estado']).toBe('Emitida');
  expect(d['Cotización']).toBe(this.cotizacionId);
  expect(d['Placa']).toBe(this.placa);
  expect(d['Pago']).toBe(pago === 'al contado' ? 'Contado' : 'Tarjeta (datos no almacenados)');
});

Then('los datos de la tarjeta no quedan en pantalla', async function (this: MundoVought) {
  await new EmitirPage(this.pagina).verificarTarjetaVacia();
});

When('el corredor vuelve a la bandeja de ventas', async function (this: MundoVought) {
  await new EmitirPage(this.pagina).irAVentaVehicular();
});

Then('la bandeja muestra la cotización como emitida con el mismo número de póliza y sin opción de emitir', async function (this: MundoVought) {
  const b = new BandejaPage(this.pagina);
  await b.esperarFila(this.cotizacionId);
  await expect(b.estado(this.cotizacionId)).toHaveText('Emitida');
  await expect(b.poliza(this.cotizacionId)).toHaveText(this.poliza);
  await expect(b.botonEmitir(this.cotizacionId)).toHaveCount(0);
});
