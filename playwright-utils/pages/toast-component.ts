import { type Page, expect } from '@playwright/test';

// One toast for the whole page, shared by several challenge cards.
export class ToastComponent {
  constructor(private page: Page) {}

  // Toast has no role or test ID, and hides with opacity (toBeVisible ignores it), so check it is fully shown.
  async expectMessage(message: string) {
    const toast = this.page.locator('#toast');
    await expect(toast).toHaveText(message);
    await expect(toast).toHaveCSS('opacity', '1');
  }
}
