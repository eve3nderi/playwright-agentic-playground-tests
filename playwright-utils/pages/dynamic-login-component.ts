import { type Page, expect } from '@playwright/test';

// Classes change on every load, so scope to the card (other cards also have a "Login" button).
export class DynamicLoginComponent {
  constructor(private page: Page) {}

  async loginWithCredentials(username: string, password: string) {
    const loginCard = this.page.getByTestId('dynamic-login-card');
    await loginCard.getByPlaceholder('Username').fill(username);
    await loginCard.getByPlaceholder('Password').fill(password);
    await loginCard.getByRole('button', { name: 'Login' }).click();
  }

  // Result messages are always on the page, just hidden, so check they are visible.
  async expectLoginMessage(message: string) {
    await expect(this.page.getByTestId('dynamic-login-card').getByText(message)).toBeVisible();
  }

  async expectLoginMessageHidden(message: string) {
    await expect(this.page.getByTestId('dynamic-login-card').getByText(message)).toBeHidden();
  }
}
