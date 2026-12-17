import { After, AfterAll, Before, BeforeAll, ITestCaseHookParameter, Status } from '@cucumber/cucumber';
import { chromium, selectors } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { ApiCliente } from './api-cliente';
import { config } from './datos';
import { MundoVought } from './world';

const DIR_EVIDENCIAS = path.join(process.cwd(), 'reports', 'evidencias');
let navegadorCompartido: import('@playwright/test').Browser | undefined;

BeforeAll(async () => {
  // Las celdas de la bandeja se identifican por su etiqueta de columna (data-label)
  selectors.setTestIdAttribute('data-label');
  fs.mkdirSync(DIR_EVIDENCIAS, { recursive: true });
});

Before({ tags: '@web' }, async function (this: MundoVought) {
  navegadorCompartido = await chromium.launch({ headless: process.env.HEADED !== '1' });
  this.browser = navegadorCompartido;
  this.context = await this.browser.newContext({ baseURL: config.baseUrl, locale: 'es-PE' });
  await this.context.tracing.start({ screenshots: true, snapshots: true });
  this.page = await this.context.newPage();
  this.page.setDefaultTimeout(10_000);
  this.page.setDefaultNavigationTimeout(15_000);
});

Before({ tags: '@api' }, async function (this: MundoVought) {
  this.api = await ApiCliente.crear();
});

After(async function (this: MundoVought, { result, pickle }: ITestCaseHookParameter) {
  const fallo = result?.status === Status.FAILED;
  const base = pickle.name.replace(/[^A-Za-z0-9-]+/g, '_').slice(0, 60);
  if (this.page && this.context) {
    if (fallo) {
      try {
        const png = await this.page.screenshot({ fullPage: true });
        this.attach(png, 'image/png');
        fs.writeFileSync(path.join(DIR_EVIDENCIAS, `${base}.png`), png);
      } catch { /* pagina ya cerrada */ }
      try { await this.context.tracing.stop({ path: path.join(DIR_EVIDENCIAS, `${base}.zip`) }); } catch { /* sin traza */ }
    } else {
      try { await this.context.tracing.stop(); } catch { /* sin traza */ }
      if (this.trazaPrevia) fs.rmSync(this.trazaPrevia, { force: true });
    }
    await this.context.close();
  }
  if (this.browser) await this.browser.close();
  if (this.api) await this.api.cerrar();
  await this.cerrarFixture();
});

AfterAll(async () => { /* nada compartido que cerrar */ });
