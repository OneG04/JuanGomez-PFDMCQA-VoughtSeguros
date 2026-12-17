import { Locator, Page } from '@playwright/test';
import { expect } from '../support/expect';

export class BandejaPage {
  constructor(private readonly page: Page) {}

  async abrir(): Promise<void> {
    await this.page.goto('/ventas');
    await expect(this.page.getByRole('heading', { name: 'Venta vehicular' })).toBeVisible();
  }

  fila(id: string): Locator {
    return this.page.getByRole('row').filter({ hasText: new RegExp(`(?<!\\d)${id}(?!\\d)`) });
  }

  async esperarFila(id: string): Promise<void> {
    await expect(this.fila(id)).toBeVisible();
  }

  async pulsarEmitir(id: string): Promise<void> {
    await this.fila(id).getByRole('button', { name: 'EMITIR' }).click();
    await expect(this.page).toHaveURL(new RegExp(`/emitir/${id}$`));
  }

  botonEmitir(id: string): Locator { return this.fila(id).getByRole('button', { name: 'EMITIR' }); }
  estado(id: string): Locator { return this.fila(id).getByTestId('Estado'); }
  poliza(id: string): Locator { return this.fila(id).getByTestId('Nº de póliza'); }

  async encabezados(): Promise<string[]> {
    return (await this.page.getByRole('columnheader').allInnerTexts()).map((t) => t.trim());
  }

  /** Posicion de la fila dentro de la tabla visible (solo se usa para comparar orden relativo). */
  async posicion(id: string): Promise<number> {
    const filas = await this.page.getByRole('row').allInnerTexts();
    const re = new RegExp(`(?<!\\d)${id}(?!\\d)`);
    return filas.findIndex((t) => re.test(t));
  }
}
