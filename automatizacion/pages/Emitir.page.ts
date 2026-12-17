import { Locator, Page } from '@playwright/test';
import { expect } from '../support/expect';

export interface DatosTarjeta { numero: string; titular: string; vencimiento: string; cvv: string }

export class EmitirPage {
  constructor(private readonly page: Page) {}

  async esperarPaso1(): Promise<void> {
    await expect(this.page.getByRole('heading', { name: 'Paso 1: Datos del contratante' })).toBeVisible();
  }

  async verificarPrecarga(dni: string, nombre: string, placa: string): Promise<void> {
    await expect(this.page.getByLabel('DNI', { exact: true })).toHaveValue(dni);
    await expect(this.page.getByLabel('Nombre', { exact: true })).toHaveValue(nombre);
    await expect(this.page.getByLabel('Placa (editable)')).toHaveValue(placa);
  }

  async completarContratante(numero: string, nombre: string, apellidos: string, edad: number): Promise<void> {
    await this.page.getByLabel('Número (celular)').fill(numero);
    await this.page.getByLabel('Nombre', { exact: true }).fill(nombre);
    await this.page.getByLabel('Apellidos').fill(apellidos);
    await this.page.getByLabel('Edad').fill(String(edad));
    await this.page.getByRole('button', { name: 'Continuar' }).click();
    await expect(this.page.getByRole('heading', { name: 'Paso 2: Medio de pago' })).toBeVisible();
  }

  private get medio(): Locator { return this.page.getByLabel('Medio de pago'); }
  private get numeroTarjeta(): Locator { return this.page.getByLabel('Número de tarjeta'); }
  private get titular(): Locator { return this.page.getByLabel('Titular'); }
  private get vencimiento(): Locator { return this.page.getByLabel('Vencimiento (MM/AA)'); }
  private get cvv(): Locator { return this.page.getByLabel('CVV'); }

  async verificarMedio(medio: 'Contado' | 'Tarjeta', cuotas?: number): Promise<void> {
    await expect(this.medio).toHaveValue(medio);
    if (medio === 'Tarjeta') {
      await expect(this.numeroTarjeta).toBeVisible();
      await expect(this.page.getByLabel(/Cuotas sin intereses/)).toHaveValue(String(cuotas));
    } else {
      await expect(this.numeroTarjeta).toBeHidden();
    }
  }

  async llenarTarjeta(t: DatosTarjeta): Promise<void> {
    await this.numeroTarjeta.fill(t.numero);
    await this.titular.fill(t.titular);
    await this.vencimiento.fill(t.vencimiento);
    await this.cvv.fill(t.cvv);
  }

  async emitir(): Promise<void> {
    await this.page.getByRole('button', { name: 'Emitir póliza' }).click();
  }

  async verificarTarjetaVacia(): Promise<void> {
    for (const campo of [this.numeroTarjeta, this.titular, this.vencimiento, this.cvv]) await expect(campo).toHaveValue('');
  }

  async verificarEmitida(): Promise<void> {
    await expect(this.page.getByRole('heading', { name: 'Póliza emitida correctamente' })).toBeVisible();
  }

  async numeroPoliza(): Promise<string> {
    const loc = this.page.locator('#fin-poliza');
    await expect(loc).toHaveText(/^POL-\d{8}$/);
    return (await loc.innerText()).trim();
  }

  async detalle(): Promise<Record<string, string>> {
    const lista = this.page.locator('#fin-detalle');
    const terminos = await lista.getByRole('term').allInnerTexts();
    const valores = await lista.getByRole('definition').allInnerTexts();
    return Object.fromEntries(terminos.map((t, i) => [t, valores[i]]));
  }

  async irAVentaVehicular(): Promise<void> {
    await this.page.getByRole('link', { name: 'Ir a Venta vehicular' }).click();
    await expect(this.page.getByRole('heading', { name: 'Venta vehicular' })).toBeVisible();
  }
}
