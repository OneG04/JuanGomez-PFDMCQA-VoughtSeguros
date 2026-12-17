import { expect as base } from '@playwright/test';

/** Aserciones con espera por condicion y timeout explicito de 10 s. */
export const expect = base.configure({ timeout: 10_000 });
