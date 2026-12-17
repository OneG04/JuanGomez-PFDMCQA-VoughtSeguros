import { Page } from '@playwright/test';
import { expect } from '../support/expect';

export class LoginPage {
  constructor(private readonly page: Page) {}

  async iniciarSesion(usuario: string, clave: string): Promise<void> {
    await this.page.goto('/login');
    await this.page.getByLabel('Usuario').fill(usuario);
    await this.page.getByLabel('Contraseña').fill(clave);
    await this.page.getByRole('button', { name: 'Ingresar' }).click();
    await expect(this.page.getByRole('heading', { name: 'Bienvenido' })).toBeVisible();
  }
}
