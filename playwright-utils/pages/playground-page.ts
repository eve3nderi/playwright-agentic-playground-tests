import { type Page, expect } from '@playwright/test';

export class PlaygroundPage {
  constructor(private page: Page) {}

  async open() {
    // '' because baseURL already points at the AI Playground page.
    await this.page.goto('');
    // The site's hosting has bot protection that sometimes sends cloud machines (like
    // GitHub Actions) to a CAPTCHA page instead. The message below makes that failure
    // easy to recognise, so nobody mistakes it for a broken test.
    await expect(
      this.page.getByRole('heading', { name: 'AI Testing Playground', level: 1 }),
      'Playground page did not load. If the call log shows a redirect to /.well-known/sgcaptcha/, the site blocked this run with a CAPTCHA (bot protection, common on CI machines): not a test bug.',
    ).toBeVisible();
  }

  async openBookingPortal() {
    await this.page.getByRole('link', { name: 'Open Booking Portal →' }).click();
    await expect(this.page).toHaveURL(/\/Restaurant-Booking\/index\.html$/);
    // The form ignores input until its script has run, which can be after the URL changes.
    await this.page.waitForLoadState('load');
  }
}
