import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '../../support/expect';
import {
  COTIZANTE_COTIZAR, CONTRATANTE, config, CUOTAS_TARJETA, cuerpoCotizacion, cuerpoEmision, Medio, PRIMA_CLASICO, VEHICULO,
} from '../../support/datos';
import { MundoVought } from '../../support/world';

const medioDe = (txt: string): Medio => (txt.includes('contado') ? 'Contado' : 'Tarjeta');
const POLIZA = /^POL-\d{8}$/;

Given('que el corredor está autenticado en el sistema', async function (this: MundoVought) {
  const r = await this.cliente.login();
  expect(r.status, 'el acceso del corredor debe ser aceptado').toBe(200);
});

// ---------- Emisión (CP-01 / CP-02) ----------
Given(/^que se registra una cotización (al contado|con pago en tarjeta en 4 cuotas)$/, async function (this: MundoVought, medio: string) {
  const m = medioDe(medio);
  const r = await this.cliente.crearCotizacion(cuerpoCotizacion(this.placa, m));
  expect(r.status, 'la cotización debe registrarse').toBe(201);
  expect(r.body.estado).toBe('Cotizada');
  expect(r.body.poliza).toBeNull();
  expect(r.body.medioPago).toBe(m);
  expect(r.body.cuotas).toBe(m === 'Tarjeta' ? CUOTAS_TARJETA : null);
  expect(r.body.id).toMatch(/^\d{6}$/);
  this.cotizacionId = r.body.id;
});

When('se verifica que la cotización puede emitirse', async function (this: MundoVought) {
  const r = await this.cliente.validarEmision(this.cotizacionId);
  expect(r.status, 'la cotización debe poder emitirse').toBe(200);
  expect(r.body.ok).toBe(true);
});

When(/^se solicita la emisión de la póliza (al contado|con una tarjeta válida de prueba)$/, async function (this: MundoVought, medio: string) {
  this.respuestaEmision = await this.cliente.emitir(this.cotizacionId, cuerpoEmision(this.placa, medioDe(medio)));
});

Then('el sistema confirma la emisión de la póliza', async function (this: MundoVought) {
  const r = this.respuestaEmision!;
  expect(r.status, 'la emisión debe ser aceptada').toBe(200);
  expect(r.body.ok).toBe(true);
  this.poliza = r.body.cotizacion.poliza;
});

Then(/^la póliza queda emitida con un número de póliza asignado y el pago (al contado|con tarjeta en 4 cuotas)$/, async function (this: MundoVought, pago: string) {
  const c = this.respuestaEmision!.body.cotizacion;
  const m = medioDe(pago);
  expect(c.estado).toBe('Emitida');
  expect(c.poliza).toMatch(POLIZA);
  expect(c.medioPago).toBe(m);
  expect(c.cuotas).toBe(m === 'Tarjeta' ? CUOTAS_TARJETA : null);
  expect(c.placa).toBe(this.placa);
  if (m === 'Tarjeta') expect(c.contratante).toBe(CONTRATANTE.nombreCompleto);
});

Then('las respuestas no exponen los datos de la tarjeta', async function (this: MundoVought) {
  this.respuestaConsulta = await this.cliente.obtener(this.cotizacionId);
  const t = config.tarjeta;
  for (const r of [this.respuestaEmision!, this.respuestaConsulta]) {
    const texto = JSON.stringify(r.body);
    expect(texto).not.toContain(t.numero);
    expect(texto).not.toContain(t.titular);
    expect(texto).not.toContain('cvv');
  }
});

Then('al consultar la cotización figura como emitida con el mismo número de póliza', async function (this: MundoVought) {
  this.respuestaConsulta = await this.cliente.obtener(this.cotizacionId);
  expect(this.respuestaConsulta.status).toBe(200);
  expect(this.respuestaConsulta.body.estado).toBe('Emitida');
  expect(this.respuestaConsulta.body.poliza).toBe(this.poliza);
});

// ---------- Cotización (CP-03) ----------
When(/^se solicita la cotización de un seguro vehicular pagado (al contado|con tarjeta en 4 cuotas sin intereses)$/, async function (this: MundoVought, pago: string) {
  this.respuesta = await this.cliente.crearCotizacion(cuerpoCotizacion(this.placa, medioDe(pago), COTIZANTE_COTIZAR));
});

function verificarCotizacion(cuerpo: Record<string, unknown>, placa: string, medio: Medio) {
  expect(cuerpo.estado).toBe('Cotizada');
  expect(cuerpo.poliza).toBeNull();
  expect(cuerpo.plan).toBe(VEHICULO.plan);
  expect(cuerpo.prima).toBe(PRIMA_CLASICO);
  expect(cuerpo.placa).toBe(placa.toUpperCase());
  expect(cuerpo.contratante).toBe(COTIZANTE_COTIZAR.nombre);
  expect(cuerpo.dni).toBe(COTIZANTE_COTIZAR.dni);
  expect(cuerpo.marca).toBe(VEHICULO.marca);
  expect(cuerpo.modelo).toBe(VEHICULO.modelo);
  expect(cuerpo.uso).toBe(VEHICULO.uso);
  expect(cuerpo.pasajeros).toBe(VEHICULO.pasajeros);
  expect(cuerpo.medioPago).toBe(medio);
  expect(cuerpo.cuotas).toBe(medio === 'Tarjeta' ? CUOTAS_TARJETA : null);
}

Then(/^el sistema registra la cotización como cotizada, sin póliza, con prima anual de 960 soles y pago (al contado|con tarjeta en 4 cuotas)$/, async function (this: MundoVought, pago: string) {
  const r = this.respuesta!;
  expect(r.status, 'la cotización debe registrarse').toBe(201);
  expect(r.body.id).toMatch(/^\d{6}$/);
  verificarCotizacion(r.body, this.placa, medioDe(pago));
  this.cotizacionId = r.body.id;
});

Then(/^al consultarla se obtienen los mismos datos con pago (al contado|con tarjeta en 4 cuotas)$/, async function (this: MundoVought, pago: string) {
  const r = await this.cliente.obtener(this.cotizacionId);
  expect(r.status).toBe(200);
  expect(r.body.id).toBe(this.cotizacionId);
  verificarCotizacion(r.body, this.placa, medioDe(pago));
});

// ---------- Consulta de la bandeja (CP-04) ----------
Given('que se registra y emite una cotización al contado', async function (this: MundoVought) {
  const c = await this.cliente.crearCotizacion(cuerpoCotizacion(this.placa, 'Contado'));
  expect(c.status).toBe(201);
  this.cotizacionId = c.body.id;
  const e = await this.cliente.emitir(this.cotizacionId, cuerpoEmision(this.placa, 'Contado'));
  expect(e.status, 'la emisión de preparación debe ser aceptada').toBe(200);
  this.poliza = e.body.cotizacion.poliza;
});

Given('que después se registra otra cotización sin emitir', async function (this: MundoVought) {
  const c = await this.cliente.crearCotizacion(cuerpoCotizacion(this.placaB, 'Contado'));
  expect(c.status).toBe(201);
  this.cotizacionIdB = c.body.id;
});

interface Hallazgo { posicion: number; item: Record<string, unknown> }

async function buscarEnBandeja(mundo: MundoVought, id: string): Promise<Hallazgo> {
  let totalPaginas = 1;
  for (let pagina = 1; pagina <= totalPaginas; pagina++) {
    const r = await mundo.cliente.listar(pagina);
    expect(r.status).toBe(200);
    totalPaginas = r.body.totalPages;
    const idx = (r.body.items as Array<Record<string, unknown>>).findIndex((i) => i.id === id);
    if (idx >= 0) return { posicion: (pagina - 1) * 10 + idx, item: r.body.items[idx] };
  }
  throw new Error(`La cotización ${id} no aparece en la bandeja.`);
}

When('se consulta la bandeja de ventas', async function (this: MundoVought) {
  this.respuesta = await this.cliente.listar(1);
});

Then('la bandeja responde con una página de hasta 10 cotizaciones y al menos 2 en total', async function (this: MundoVought) {
  const r = this.respuesta!;
  expect(r.status).toBe(200);
  expect(r.body.page).toBe(1);
  expect(r.body.items.length).toBeLessThanOrEqual(10);
  expect(r.body.totalPages).toBeGreaterThanOrEqual(1);
  expect(r.body.total).toBeGreaterThanOrEqual(2);
  for (const i of r.body.items) {
    for (const campo of ['id', 'contratante', 'marca', 'placa', 'estado', 'poliza']) expect(i).toHaveProperty(campo);
  }
});

Then('la cotización pendiente figura como cotizada y sin número de póliza', async function (this: MundoVought) {
  const h = await buscarEnBandeja(this, this.cotizacionIdB);
  expect(h.item.estado).toBe('Cotizada');
  expect(h.item.poliza).toBeNull();
});

Then('la cotización emitida figura como emitida y con su número de póliza', async function (this: MundoVought) {
  const h = await buscarEnBandeja(this, this.cotizacionId);
  expect(h.item.estado).toBe('Emitida');
  expect(h.item.poliza).toMatch(POLIZA);
});

Then('la cotización pendiente se lista antes que la emitida', async function (this: MundoVought) {
  const b = await buscarEnBandeja(this, this.cotizacionIdB);
  const a = await buscarEnBandeja(this, this.cotizacionId);
  expect(b.posicion).toBeLessThan(a.posicion);
});
