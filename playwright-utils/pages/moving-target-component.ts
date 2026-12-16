import type { Page } from '@playwright/test';

export class MovingTargetComponent {
  constructor(private page: Page) {}

  // The whole task is one click: catching the button is the challenge.
  async catchMovingButton() {
    // Jumps every 1.5 s; click() waits for it to settle and retries, so no extra wait.
    await this.page.getByRole('button', { name: 'Catch Me' }).click();
  }
}
