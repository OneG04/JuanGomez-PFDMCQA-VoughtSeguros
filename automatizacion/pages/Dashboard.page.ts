import { Page } from '@playwright/test';
import { expect } from '../support/expect';

export class DashboardPage {
  constructor(private readonly page: Page) {}

  async irANuevaCotizacion(): Promise<void> {
    await this.page.getByRole('main').getByRole('link', { name: /Nueva cotización/ }).click();
    await expect(this.page.getByRole('heading', { name: 'Nueva cotización vehicular' })).toBeVisible();
  }

  async irAVentaVehicular(): Promise<void> {
    await this.page.getByRole('main').getByRole('link', { name: /Venta vehicular/ }).click();
    await expect(this.page.getByRole('heading', { name: 'Venta vehicular' })).toBeVisible();
  }
}
