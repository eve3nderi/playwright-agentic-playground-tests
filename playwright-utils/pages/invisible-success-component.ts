import { type Page, expect } from '@playwright/test';

// IDs: "Submit" and this placeholder appear in other cards, and this card has no role or test ID to scope to.
export class InvisibleSuccessComponent {
  constructor(private page: Page) {}

  async submitEmail(email: string) {
    await this.page.locator('#ghost-email').fill(email);
    await this.page.locator('#ghost-submit').click();
  }

  // The user must be able to see the confirmation; if it is hidden, this test should fail.
  async expectConfirmation(email: string) {
    const confirmation = this.page.locator('#ghost-result');
    await expect(confirmation).toHaveText(`Form submitted successfully. Confirmation sent to ${email}.`);
    await expect(confirmation).toBeVisible();
  }
}
