import { Given, When } from '@cucumber/cucumber';
import { expect } from '../../support/expect';
import { BandejaPage } from '../../pages/Bandeja.page';
import { DashboardPage } from '../../pages/Dashboard.page';
import { LoginPage } from '../../pages/Login.page';
import { config, Medio } from '../../support/datos';
import { MundoVought } from '../../support/world';

Given('que el corredor inició sesión en el portal', async function (this: MundoVought) {
  await new LoginPage(this.pagina).iniciarSesion(config.usuario, config.clave);
});

// ---- Preparacion de datos (fixture): no forma parte de lo que se verifica ----
Given(/^que existe una cotización pendiente de emisión (al contado|con pago en tarjeta en 4 cuotas)$/, async function (this: MundoVought, medio: string) {
  const m: Medio = medio === 'al contado' ? 'Contado' : 'Tarjeta';
  const api = await this.fixture();
  this.cotizacionId = await api.prepararCotizacion(this.placa, m);
});

Given('que existe una cotización ya emitida al contado', async function (this: MundoVought) {
  const api = await this.fixture();
  const r = await api.prepararEmitidaContado(this.placa);
  this.cotizacionId = r.id;
  this.poliza = r.poliza;
});

Given('que después se registró otra cotización pendiente de emisión', async function (this: MundoVought) {
  const api = await this.fixture();
  this.cotizacionIdB = await api.prepararCotizacion(this.placaB, 'Contado');
});

When('el corredor abre la bandeja de ventas desde el inicio', async function (this: MundoVought) {
  await new DashboardPage(this.pagina).irAVentaVehicular();
  await expect(this.pagina).toHaveURL(/\/ventas$/);
});

When('el corredor elige emitir esa cotización desde la bandeja de ventas', async function (this: MundoVought) {
  const bandeja = new BandejaPage(this.pagina);
  await bandeja.abrir();
  await bandeja.esperarFila(this.cotizacionId);
  await bandeja.pulsarEmitir(this.cotizacionId);
});
