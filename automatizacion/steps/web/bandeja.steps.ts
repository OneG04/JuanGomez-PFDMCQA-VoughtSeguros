import { Then } from '@cucumber/cucumber';
import { expect } from '../../support/expect';
import { BandejaPage } from '../../pages/Bandeja.page';
import { MundoVought } from '../../support/world';

Then('la bandeja muestra las columnas ID, Contratante, Marca, Placa, Estado, Nº de póliza y Acción', async function (this: MundoVought) {
  const b = new BandejaPage(this.pagina);
  await b.esperarFila(this.cotizacionIdB);
  expect(await b.encabezados()).toEqual(['ID', 'Contratante', 'Marca', 'Placa', 'Estado', 'Nº de póliza', 'Acción']);
});

Then('la cotización pendiente figura como cotizada, sin número de póliza y con opción de emitir', async function (this: MundoVought) {
  const b = new BandejaPage(this.pagina);
  await expect(b.estado(this.cotizacionIdB)).toHaveText('Cotizada');
  await expect(b.poliza(this.cotizacionIdB)).toHaveText('—');
  await expect(b.botonEmitir(this.cotizacionIdB)).toBeVisible();
});

Then('la cotización emitida figura como emitida, con su número de póliza y sin opción de emitir', async function (this: MundoVought) {
  const b = new BandejaPage(this.pagina);
  await b.esperarFila(this.cotizacionId);
  await expect(b.estado(this.cotizacionId)).toHaveText('Emitida');
  await expect(b.poliza(this.cotizacionId)).toHaveText(/^POL-\d{8}$/);
  await expect(b.botonEmitir(this.cotizacionId)).toHaveCount(0);
});

Then('la cotización pendiente aparece antes que la emitida', async function (this: MundoVought) {
  const b = new BandejaPage(this.pagina);
  const posB = await b.posicion(this.cotizacionIdB);
  const posA = await b.posicion(this.cotizacionId);
  expect(posB, 'la cotización pendiente debe estar en la página').toBeGreaterThanOrEqual(0);
  expect(posA, 'la cotización emitida debe estar en la página').toBeGreaterThanOrEqual(0);
  expect(posB).toBeLessThan(posA);
});
