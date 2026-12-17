import { APIRequestContext, request } from '@playwright/test';
import { config, cuerpoCotizacion, cuerpoEmision, Medio } from './datos';

export interface Respuesta {
  status: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  body: any;
}

/** Cliente HTTP del portal (usa el `request` de Playwright; la cookie de sesion la gestiona el contexto). */
export class ApiCliente {
  private constructor(private readonly ctx: APIRequestContext) {}

  static async crear(): Promise<ApiCliente> {
    const ctx = await request.newContext({ baseURL: config.baseUrl, timeout: 15000 });
    return new ApiCliente(ctx);
  }

  private async resp(r: import('@playwright/test').APIResponse): Promise<Respuesta> {
    let body: unknown = null;
    try { body = await r.json(); } catch { body = null; }
    return { status: r.status(), body };
  }

  login(): Promise<Respuesta> {
    return this.ctx.post('/api/login', { data: { usuario: config.usuario, clave: config.clave } }).then((r) => this.resp(r));
  }
  crearCotizacion(cuerpo: object): Promise<Respuesta> {
    return this.ctx.post('/api/cotizaciones', { data: cuerpo }).then((r) => this.resp(r));
  }
  validarEmision(id: string): Promise<Respuesta> {
    return this.ctx.get(`/api/cotizaciones/${id}/validar-emision`).then((r) => this.resp(r));
  }
  emitir(id: string, cuerpo: object): Promise<Respuesta> {
    return this.ctx.post(`/api/cotizaciones/${id}/emitir`, { data: cuerpo }).then((r) => this.resp(r));
  }
  obtener(id: string): Promise<Respuesta> {
    return this.ctx.get(`/api/cotizaciones/${id}`).then((r) => this.resp(r));
  }
  listar(page: number): Promise<Respuesta> {
    return this.ctx.get(`/api/cotizaciones?page=${page}`).then((r) => this.resp(r));
  }
  async cerrar(): Promise<void> { await this.ctx.dispose(); }

  /** Sesion nueva ya autenticada. */
  static async autenticado(): Promise<ApiCliente> {
    const c = await ApiCliente.crear();
    const r = await c.login();
    if (r.status !== 200) { await c.cerrar(); throw new Error(`No se pudo autenticar el corredor (estado ${r.status}).`); }
    return c;
  }

  // ---- Preparacion de datos (fixtures) ----
  async prepararCotizacion(placa: string, medio: Medio): Promise<string> {
    const r = await this.crearCotizacion(cuerpoCotizacion(placa, medio));
    if (r.status !== 201) throw new Error(`No se pudo preparar la cotizacion (estado ${r.status}).`);
    return r.body.id as string;
  }
  async prepararEmitidaContado(placa: string): Promise<{ id: string; poliza: string }> {
    const id = await this.prepararCotizacion(placa, 'Contado');
    const r = await this.emitir(id, cuerpoEmision(placa, 'Contado'));
    if (r.status !== 200) throw new Error(`No se pudo preparar la emision (estado ${r.status}).`);
    return { id, poliza: r.body.cotizacion.poliza as string };
  }
}
