import { IWorldOptions, setDefaultTimeout, setWorldConstructor, World } from '@cucumber/cucumber';
import { Browser, BrowserContext, Page } from '@playwright/test';
import { ApiCliente, Respuesta } from './api-cliente';
import { placaUnica } from './datos';

setDefaultTimeout(60_000);

/** Estado de un escenario. Cada escenario tiene su propio mundo (aislamiento). */
export class MundoVought extends World {
  // Capa WEB
  browser?: Browser;
  context?: BrowserContext;
  page?: Page;
  // Capa API
  api?: ApiCliente;
  // Fixture de datos para escenarios WEB (preparacion, no verificacion)
  private fixtureCliente?: ApiCliente;

  // Datos del escenario
  placa = placaUnica();
  placaB = placaUnica();
  cotizacionId = '';
  cotizacionIdB = '';
  poliza = '';
  respuesta?: Respuesta;
  respuestaEmision?: Respuesta;
  respuestaConsulta?: Respuesta;
  detalleResumen: Record<string, string> = {};
  trazaPrevia?: string;

  constructor(opciones: IWorldOptions) { super(opciones); }

  get pagina(): Page {
    if (!this.page) throw new Error('Este escenario no tiene navegador (falta la etiqueta @web).');
    return this.page;
  }
  get cliente(): ApiCliente {
    if (!this.api) throw new Error('Este escenario no tiene cliente API (falta la etiqueta @api).');
    return this.api;
  }
  async fixture(): Promise<ApiCliente> {
    if (!this.fixtureCliente) this.fixtureCliente = await ApiCliente.autenticado();
    return this.fixtureCliente;
  }
  async cerrarFixture(): Promise<void> {
    if (this.fixtureCliente) { await this.fixtureCliente.cerrar(); this.fixtureCliente = undefined; }
  }
}

setWorldConstructor(MundoVought);
