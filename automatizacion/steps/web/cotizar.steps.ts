import { Then, When } from '@cucumber/cucumber';
import { expect } from '../../support/expect';
import { CotizarPage } from '../../pages/Cotizar.page';
import { DashboardPage } from '../../pages/Dashboard.page';
import { COTIZANTE_COTIZAR, CUOTAS_TARJETA, VEHICULO } from '../../support/datos';
import { MundoVought } from '../../support/world';

When('el corredor inicia una nueva cotización desde el inicio', async function (this: MundoVought) {
  await new DashboardPage(this.pagina).irANuevaCotizacion();
});

When('registra a la contratante {string} con una placa nueva y el plan Clásico', async function (this: MundoVought, nombre: string) {
  expect(nombre).toBe(COTIZANTE_COTIZAR.nombre);
  await new CotizarPage(this.pagina).completarContratanteYPlan(this.placa, COTIZANTE_COTIZAR.dni, nombre, 'Clásico');
});

When('indica un Toyota Corolla de uso particular con 5 pasajeros', async function (this: MundoVought) {
  const p = new CotizarPage(this.pagina);
  await p.verificarPlacaPrecargada(this.placa);
  await p.completarVehiculo(VEHICULO.pasajeros, VEHICULO.marca, VEHICULO.modelo, VEHICULO.uso);
});

When('elige pagar al contado', async function (this: MundoVought) {
  await new CotizarPage(this.pagina).elegirContado();
});

When('elige pagar con tarjeta en 4 cuotas sin intereses', async function (this: MundoVought) {
  await new CotizarPage(this.pagina).elegirTarjeta(CUOTAS_TARJETA);
});

When('finaliza la cotización', async function (this: MundoVought) {
  const p = new CotizarPage(this.pagina);
  await p.finalizar();
  this.detalleResumen = await p.resumen();
});

Then('se muestra el resumen de la cotización como cotizada y sin número de póliza', async function (this: MundoVought) {
  const d = this.detalleResumen;
  expect(d['ID de cotización']).toMatch(/^\d{6}$/);
  expect(d['Estado']).toBe('Cotizada');
  expect(d['Nº de póliza']).toBe('—');
});

Then('el resumen detalla a la contratante, el plan Clásico de 960 soles anuales y el vehículo', async function (this: MundoVought) {
  const d = this.detalleResumen;
  expect(d['Contratante']).toBe(COTIZANTE_COTIZAR.nombre);
  expect(d['DNI']).toBe(COTIZANTE_COTIZAR.dni);
  expect(d['Plan']).toBe('Clásico · S/ 960 anual');
  expect(d['Placa']).toBe(this.placa);
  expect(d['Vehículo']).toBe('Toyota Corolla');
  expect(d['Uso']).toBe('Particular');
  expect(d['Pasajeros']).toBe('5');
});

Then(/^el resumen indica la forma de pago (al contado|con tarjeta en 4 cuotas sin intereses)$/, async function (this: MundoVought, pago: string) {
  const esperado = pago === 'al contado' ? 'Contado' : 'Tarjeta · 4 cuotas sin intereses';
  expect(this.detalleResumen['Forma de pago']).toBe(esperado);
});

Then('se ofrece continuar a la emisión o ir a la bandeja de ventas', async function (this: MundoVought) {
  const p = new CotizarPage(this.pagina);
  await expect(p.continuarAEmision).toBeVisible();
  await expect(p.irAVentas).toBeVisible();
});
