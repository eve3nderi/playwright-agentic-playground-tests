import type { Page } from '@playwright/test';

export class FlakyLoaderComponent {
  constructor(private page: Page) {}

  async loadContentAndClickLoadedButton() {
    await this.page.getByRole('button', { name: 'Load Content' }).click();
    // click() waits for "Click Me Now" through the 3–8 s delay, so no explicit wait.
    await this.page.getByRole('button', { name: 'Click Me Now' }).click();
  }
}
