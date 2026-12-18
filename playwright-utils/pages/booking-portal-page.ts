// PAGE OBJECT FOR THE BOOKING PORTAL
// A page object holds HOW to use a page (which buttons to click, which fields to fill),
// so the tests only say WHAT the user does. If the page changes, we fix it here once,
// not in every test.
//
// The methods come in two kinds:
//  - ACTION methods (fillBooking, confirmReservationWithServerResponse) do things,
//    like a user would.
//  - CHECK methods (expect...) hold the test's goal: what the user should see,
//    or what the server should receive.

// Page = the browser tab. Request = one network call the page makes.
// expect = Playwright's check function; it keeps retrying for a few seconds until
// the check passes, so we never need fixed waits like "sleep 2 seconds".
import { type Page, type Request, expect } from '@playwright/test';

// The data a test types into the booking form (the values live in data/booking.ts).
export type Booking = {
  partySize: string;  // '1' to '10', as shown in the dropdown
  tableType: string;  // 'Standard Table', 'Group Booking' or 'Private Dining'
  date: string;       // YYYY-MM-DD, must be in next month (see fillBooking)
  time: string;       // a time button's label, e.g. '5:00 PM'
  name: string;
  email: string;
  phone: string;
};

export class BookingPortalPage {
  // The page object gets the browser tab when it's created (by the PageManager).
  constructor(private page: Page) {}

  // STEP 1 ONLY: Party & Table. Picks a party size and a table type, then clicks
  // "Choose Date & Time →". Both choices are optional, so a test can leave one or
  // both out to check the error the user gets. This method does NOT check where the
  // form ends up: a valid choice moves on to step 2, an invalid one stays on step 1,
  // and each test checks the outcome it expects.
  async choosePartyAndTable(partySize?: string, tableType?: string) {
    // The dropdown has a <label> "Party size", so we find it by that label.
    if (partySize) await this.page.getByLabel('Party size').selectOption(partySize);
    // The table types are buttons; the name match is partial, so 'Standard Table'
    // finds the button "Standard Table Up to 6 guests Free".
    if (tableType) await this.page.getByRole('button', { name: tableType }).click();
    await this.page.getByRole('button', { name: 'Choose Date & Time →' }).click();
  }

  // Fills steps 1–3 of the form and stops on step 4 (the review screen),
  // just before "Confirm Reservation". Every locator below finds elements the way a
  // user does: by their label (getByLabel) or by role and visible name (getByRole).
  async fillBooking(booking: Booking) {
    // STEP 1: Party & Table (reuses the step-1 method above).
    await this.choosePartyAndTable(booking.partySize, booking.tableType);
    // A valid booking must move on to step 2. Checking its heading makes sure of that
    // before we start clicking the calendar.
    await expect(this.page.getByRole('heading', { name: 'Date & Time', level: 2 })).toBeVisible();

    // STEP 2: Date & Time
    // Which days can be booked changes every day: past days are disabled, and two days
    // each month are fully booked (always between the 10th and the 27th).
    // So we always go to NEXT month and pick a day from 1 to 9: never past, never full.
    await this.page.getByRole('button', { name: 'Next month' }).click();
    // booking.date is like "2027-01-05". slice(8) takes the day "05", Number() makes
    // it 5, and String() makes it "5", because the calendar buttons say "5", not "05".
    // exact: true so "5" doesn't also match buttons like "15" or "25".
    await this.page.getByRole('button', { name: String(Number(booking.date.slice(8))), exact: true }).click();
    // A safety check before moving on: the page confirms the date it picked.
    await expect(this.page.getByText(`Selected: ${booking.date}`)).toBeVisible();
    await this.page.getByRole('button', { name: booking.time }).click();
    await this.page.getByRole('button', { name: 'Your Details →' }).click();

    // STEP 3: Your Details
    await this.page.getByLabel('Full name').fill(booking.name);
    await this.page.getByLabel('Email').fill(booking.email);
    await this.page.getByLabel('Phone (UK)').fill(booking.phone);
    await this.page.getByRole('button', { name: 'Review →' }).click();

    // We should now be on STEP 4 (Confirm). Checking its heading makes sure the form
    // really moved on, so a later failure points at the right step.
    // exact: true because matching is otherwise partial and ignores capitals, so
    // 'Confirm' would also match the heading "Reservation confirmed!".
    await expect(this.page.getByRole('heading', { name: 'Confirm', exact: true, level: 2 })).toBeVisible();
  }

  // Clicks "Confirm Reservation" with a FAKE server answer, and returns a list of
  // every booking request the page sent, so a test can look inside them or count them.
  //   status 201 = "created" (booking saved)
  //   status 500 = "internal server error" (something broke on the server)
  //   clickCount 1 = a normal click; 2 = a quick double-click, like an impatient user
  async confirmReservationWithServerResponse(status: number, clickCount = 1): Promise<Request[]> {
    // An empty list that fills up as booking requests happen.
    const sentRequests: Request[] = [];
    // page.on('request') runs for every network call the page makes.
    // We keep only the ones going to the booking server.
    this.page.on('request', (request) => {
      if (request.url().endsWith('/api/mock/reservations')) sentRequests.push(request);
    });
    // page.route catches any request to this address before it leaves the browser
    // and answers it ourselves with route.fulfill. The real server is never contacted.
    // '**' means "any start of the address".
    // Calling this method again replaces the earlier answer, because Playwright uses
    // the NEWEST matching route. The retry test relies on this: first 500, then 201.
    await this.page.route('**/api/mock/reservations', (route) => route.fulfill({ status, json: {} }));
    // Start listening for the first request BEFORE clicking, so we can't miss it.
    // (No `await` here: we only start listening. We wait for it after the click.)
    const firstRequest = this.page.waitForRequest('**/api/mock/reservations');
    // clickCount: 2 sends both clicks straight away, without waiting for the button
    // to be clickable again, which is exactly what a fast double-click does.
    await this.page.getByRole('button', { name: 'Confirm Reservation' }).click({ clickCount });
    // Make sure the booking was really sent before handing the list back.
    await firstRequest;
    return sentRequests;
  }

  // CHECK: the booking succeeded. `summary` is the list of values the user should see
  // on the success screen, in order: party, table type, date and time, name.
  async expectReservationConfirmed(summary: string[]) {
    // The success screen: the <section> that holds the "Reservation confirmed!" heading.
    // Checking inside it proves the values belong to the confirmation, not to some
    // other part of the page. Kept as a constant because it's used 3 times below.
    const successScreen = this.page.locator('section', {
      has: this.page.getByRole('heading', { name: 'Reservation confirmed!' }),
    });
    await expect(successScreen).toBeVisible();
    // The summary is a list of label/value pairs; each value has the role "definition".
    // toHaveText with a list checks every value, in order.
    await expect(successScreen.getByRole('definition')).toHaveText(summary);
    // The booking reference is random every time (e.g. WDU-519889), so we check its
    // FORMAT: "WDU-" followed by exactly 6 digits. ^ and $ mean "nothing before or after".
    await expect(successScreen.getByText(/^WDU-\d{6}$/)).toBeVisible();
  }

  // CHECK: step 1 rejected the user's choice. The user sees `error` and the form
  // does NOT move on to step 2.
  async expectStillOnPartyAndTable(error: string) {
    // 1. The user can see the error, INSIDE the step-1 box ("Party & Table" section).
    //    Looking only there means the test fails if the error ever shows up in the
    //    wrong place (e.g. another step or a page banner), where the user would miss it.
    //    The error lines have no role, so we find them by their text; exact: true means
    //    the WHOLE message must match.
    const partyAndTableStep = this.page.locator('section', {
      has: this.page.getByRole('heading', { name: 'Party & Table', level: 2 }),
    });
    await expect(partyAndTableStep.getByText(error, { exact: true })).toBeVisible();
    // 2. The user is still on step 1...
    await expect(this.page.getByRole('heading', { name: 'Party & Table', level: 2 })).toBeVisible();
    // 3. ...and step 2 did not open. Checked AFTER the error appears, so the page has
    //    already reacted to the click (a "not shown" check run too early proves nothing).
    await expect(this.page.getByRole('heading', { name: 'Date & Time', level: 2 })).toBeHidden();
  }

  // CHECK: the booking failed in a way the user can recover from.
  async expectReservationFailed(message: string) {
    // 1. The user can see the error message. exact: true means the WHOLE message
    //    must match, so a different, longer message would fail the test.
    await expect(this.page.getByText(message, { exact: true })).toBeVisible();
    // 2. The user can try again: the Confirm button is still clickable.
    await expect(this.page.getByRole('button', { name: 'Confirm Reservation' })).toBeEnabled();
    // 3. The user is NOT told the booking worked.
    await expect(this.page.getByRole('heading', { name: 'Reservation confirmed!' })).toBeHidden();
  }

  // CHECK: how many booking requests reached the server.
  // Call this AFTER checking the confirmation: by then every click has already sent
  // its request, so the count is final. (A plain, non-retrying check is right here:
  // the requests aren't on the page, they're a list we collected.)
  async expectBookingRequestCount(sentRequests: Request[], count: number) {
    expect(sentRequests).toHaveLength(count);
  }

  // CHECK: the data the page sent to the server.
  // POST is the kind of request used to send new data (here, a new booking).
  // postDataJSON() reads the data inside the request; toEqual checks it matches
  // `expectedData` exactly, with no missing or extra fields.
  async expectBookingDataSentToServer(sentRequest: Request, expectedData: Record<string, string>) {
    expect(sentRequest.method()).toBe('POST');
    expect(sentRequest.postDataJSON()).toEqual(expectedData);
  }
}
