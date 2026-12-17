import { type Page, type Request, expect } from '@playwright/test';

export type Booking = {
  partySize: string;
  tableType: string;
  date: string; // YYYY-MM-DD, in next month
  time: string;
  name: string;
  email: string;
  phone: string;
};

export class BookingPortalPage {
  constructor(private page: Page) {}

  // Steps 1–3 of the form, ending on the review step.
  async fillBooking(booking: Booking) {
    await this.page.getByLabel('Party size').selectOption(booking.partySize);
    await this.page.getByRole('button', { name: booking.tableType }).click();
    await this.page.getByRole('button', { name: 'Choose Date & Time →' }).click();
    // Next month's days 1–9 are never fully booked or in the past, so the test works on any day.
    await this.page.getByRole('button', { name: 'Next month' }).click();
    await this.page.getByRole('button', { name: String(Number(booking.date.slice(8))), exact: true }).click();
    await expect(this.page.getByText(`Selected: ${booking.date}`)).toBeVisible();
    await this.page.getByRole('button', { name: booking.time }).click();
    await this.page.getByRole('button', { name: 'Your Details →' }).click();
    await this.page.getByLabel('Full name').fill(booking.name);
    await this.page.getByLabel('Email').fill(booking.email);
    await this.page.getByLabel('Phone (UK)').fill(booking.phone);
    await this.page.getByRole('button', { name: 'Review →' }).click();
    await expect(this.page.getByRole('heading', { name: 'Confirm', level: 2 })).toBeVisible();
  }

  // Fakes the booking server's answer and returns the request the page sent to it.
  // Calling it again replaces the earlier answer: Playwright uses the newest matching route.
  async confirmReservationWithServerResponse(status: number): Promise<Request> {
    await this.page.route('**/api/mock/reservations', (route) => route.fulfill({ status, json: {} }));
    const sentRequest = this.page.waitForRequest('**/api/mock/reservations');
    await this.page.getByRole('button', { name: 'Confirm Reservation' }).click();
    return sentRequest;
  }

  async expectReservationConfirmed(summary: string[]) {
    await expect(this.page.getByRole('heading', { name: 'Reservation confirmed!' })).toBeVisible();
    // Only the success summary is visible now; the hidden review step is ignored by getByRole.
    await expect(this.page.getByRole('definition')).toHaveText(summary);
    // The reference is random on every booking, so check its format, not its value.
    await expect(this.page.getByText(/^WDU-\d{6}$/)).toBeVisible();
  }

  async expectReservationFailed(message: string) {
    await expect(this.page.getByText(message)).toBeVisible();
    // The user stays on the review step and can try again.
    await expect(this.page.getByRole('button', { name: 'Confirm Reservation' })).toBeEnabled();
    await expect(this.page.getByRole('heading', { name: 'Reservation confirmed!' })).toBeHidden();
  }

  async expectReservationSentToServer(sentRequest: Request, expectedData: Record<string, string>) {
    expect(sentRequest.method()).toBe('POST');
    expect(sentRequest.postDataJSON()).toEqual(expectedData);
  }
}
