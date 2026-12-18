import { type Page, expect } from '@playwright/test';

export class PlaygroundPage {
  constructor(private page: Page) {}

  async open() {
    // '' because baseURL already points at the AI Playground page.
    await this.page.goto('');
    await expect(this.page.getByRole('heading', { name: 'AI Testing Playground', level: 1 })).toBeVisible();
  }

  async openBookingPortal() {
    await this.page.getByRole('link', { name: 'Open Booking Portal →' }).click();
    await expect(this.page).toHaveURL(/\/Restaurant-Booking\/index\.html$/);
    // The form ignores input until its script has run, which can be after the URL changes.
    await this.page.waitForLoadState('load');
  }
}
