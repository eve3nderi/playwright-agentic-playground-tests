import { type Page, expect } from '@playwright/test';

export type User = { id: number; name: string; email: string; role: string };

// IDs: the status line and user list have no role, and the card has no test ID to scope to.
export class ApiInterceptComponent {
  constructor(private page: Page) {}

  // Replaces the real server's answer, so the test controls what the page receives.
  async fetchUserDataWithServerResponse(status: number, users?: User[]) {
    await this.page.route('**/api/user.json', (route) => route.fulfill({ status, json: users }));
    await this.page.getByRole('button', { name: 'Fetch User Data' }).click();
  }

  async expectStatusMessage(message: string) {
    const statusMessage = this.page.locator('#intercept-status');
    await expect(statusMessage).toHaveText(message);
    await expect(statusMessage).toBeVisible();
  }

  async expectUsersShown(users: User[]) {
    const userList = this.page.locator('#intercept-result');
    await expect(userList).toBeVisible();
    for (const user of users) {
      await expect(userList.getByText(`Name: ${user.name}`)).toBeVisible();
      await expect(userList.getByText(`Email: ${user.email}`)).toBeVisible();
    }
  }

  async expectNoUsersShown() {
    await expect(this.page.locator('#intercept-result')).toBeHidden();
  }
}
