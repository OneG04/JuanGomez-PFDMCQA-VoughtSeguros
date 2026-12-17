import { Locator, Page } from '@playwright/test';
import { expect } from '../support/expect';

export class CotizarPage {
  constructor(private readonly page: Page) {}

  async completarContratanteYPlan(placa: string, dni: string, nombre: string, plan: 'Clásico'): Promise<void> {
    await this.page.getByLabel('Placa', { exact: true }).fill(placa);
    await this.page.getByLabel('DNI', { exact: true }).fill(dni);
    await this.page.getByLabel('Nombre del contratante').fill(nombre);
    await this.page.getByRole('radio', { name: new RegExp(`^${plan}`) }).click();
    await this.page.getByRole('button', { name: 'Continuar' }).click();
  }

  async verificarPlacaPrecargada(placaMayusculas: string): Promise<void> {
    await expect(this.page.getByLabel('Placa (editable)')).toHaveValue(placaMayusculas);
  }

  async completarVehiculo(pasajeros: number, marca: string, modelo: string, uso: string): Promise<void> {
    await this.page.getByLabel('Número de pasajeros').selectOption(String(pasajeros));
    await this.page.getByLabel('Marca', { exact: true }).selectOption(marca);
    await this.page.getByLabel('Modelo', { exact: true }).selectOption(modelo);
    await this.page.getByLabel('Uso del vehículo').selectOption(uso);
    await this.page.getByRole('button', { name: 'Continuar' }).click();
  }

  private get medio(): Locator { return this.page.getByLabel('Forma de pago', { exact: true }); }
  private get cuotas(): Locator { return this.page.getByLabel(/Cuotas sin intereses/); }

  async elegirContado(): Promise<void> {
    await this.medio.selectOption('Contado');
    await expect(this.cuotas).toBeDisabled();
  }

  async elegirTarjeta(cuotas: number): Promise<void> {
    await this.medio.selectOption('Tarjeta');
    await expect(this.cuotas).toBeEnabled();
    await this.cuotas.selectOption(String(cuotas));
  }

  async finalizar(): Promise<void> {
    await this.page.getByRole('button', { name: 'Finalizar cotización' }).click();
    await expect(this.page.getByRole('heading', { name: 'Resumen de la cotización' })).toBeVisible();
  }

  /** Resumen como mapa etiqueta -> valor (lista de definiciones). */
  async resumen(): Promise<Record<string, string>> {
    const lista = this.page.locator('#detalle');
    const terminos = await lista.getByRole('term').allInnerTexts();
    const valores = await lista.getByRole('definition').allInnerTexts();
    return Object.fromEntries(terminos.map((t, i) => [t, valores[i]]));
  }

  get continuarAEmision(): Locator { return this.page.getByRole('link', { name: 'Continuar a emisión' }); }
  get irAVentas(): Locator { return this.page.getByRole('link', { name: 'Ir a Venta vehicular' }); }
}
