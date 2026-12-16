import { type Page, expect } from '@playwright/test';

export class PlaygroundPage {
  constructor(private page: Page) {}

  async open() {
    // '' because baseURL already points at the AI Playground page.
    await this.page.goto('');
    await expect(this.page.getByRole('heading', { name: 'AI Testing Playground', level: 1 })).toBeVisible();
  }
}
