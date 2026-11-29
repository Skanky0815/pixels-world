import type { Page } from '@playwright/test';

/** The upright game's rotation guard exposes the same public main-menu action. */
export async function openMainMenu(page: Page) {
  const guardMenu = page.locator('.orientation-guard[open] button');

  if (await guardMenu.isVisible()) await guardMenu.click();
  else await page.locator('main > header .pause-toggle').click();
}
