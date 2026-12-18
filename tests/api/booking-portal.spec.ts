// BOOKING PORTAL TESTS
// The Booking Portal is a restaurant booking form with 4 steps:
//   1. Party & Table  2. Date & Time  3. Your Details  4. Confirm
// When the user clicks "Confirm Reservation", the page sends the booking to a server.
// These tests never use a real server: we FAKE the server's answer with page.route
// (see confirmReservationWithServerResponse in the page object). That lets us decide
// whether the server says "saved" (201) or "something broke" (500), and check what the
// user sees in each case. This is how you test a partner integration without
// depending on the partner's system being up.

// `test` is our own version of Playwright's test, which gives every test the `pom`
// helper (the page manager: one place to reach every page object).
import { test } from '../../playwright-utils/fixtures';
// The booking data lives in one shared file (see the comments there):
//  - booking: what the user types into the form
//  - bookingSummary: what the user should see on the success screen
//  - bookingSentData: the exact data the page should send to the server
import { booking, bookingSummary, bookingSentData } from '../../playwright-utils/data/booking';

// test.describe groups all the Booking Portal tests together in the report.
// The @regression tag lets us run just this group later, e.g. in CI:
//   npx playwright test --grep @regression
test.describe('Booking Portal', { tag: '@regression' }, () => {
  // beforeEach runs before EVERY test below. Each test starts from the
  // Playground home page and clicks through to the Booking Portal, like a real user.
  test.beforeEach(async ({ pom }) => {
    await pom.playgroundPage.open();
    await pom.playgroundPage.openBookingPortal();
  });

  // HAPPY PATH: the server accepts the booking and the user sees a confirmation.
  // @smoke: one of the few critical tests that must pass before the full suite runs in CI.
  test('User can book a table', { tag: '@smoke' }, async ({ pom }) => {
    // Steps 1–3: party size, table, date, time, name, email, phone, then "Review".
    await pom.bookingPortalPage.fillBooking(booking);
    // Step 4: click "Confirm Reservation". The fake server answers 201 ("created").
    await pom.bookingPortalPage.confirmReservationWithServerResponse(201);
    // The user sees "Reservation confirmed!", the booking summary, and a reference.
    await pom.bookingPortalPage.expectReservationConfirmed(bookingSummary);
  });

  // WHAT WE SEND TO THE SERVER: the screen can look right while the server
  // receives the wrong data. This test checks the data itself.
  test("Booking sends the user's details to the server", async ({ pom }) => {
    await pom.bookingPortalPage.fillBooking(booking);
    // We get back the list of requests the page sent. The square brackets take the
    // first (and only) one out of the list, so we can look inside it.
    const [sentRequest] = await pom.bookingPortalPage.confirmReservationWithServerResponse(201);
    // Compare it with the exact data the server should receive. If a developer
    // changes the format (e.g. stops removing spaces from the phone number), the
    // partner might reject the booking, and this test will catch it.
    await pom.bookingPortalPage.expectBookingDataSentToServer(sentRequest, bookingSentData);
  });

  // NEGATIVE PATH: the server breaks. A real server can't be made to fail on demand,
  // but a fake one can: we answer 500 ("internal server error").
  // @smoke: a partner failure the user must always be told about.
  test('User sees an error when the booking server fails', { tag: '@smoke' }, async ({ pom }) => {
    await pom.bookingPortalPage.fillBooking(booking);
    await pom.bookingPortalPage.confirmReservationWithServerResponse(500);
    // The user sees the error, can still click Confirm, and does NOT see "confirmed".
    await pom.bookingPortalPage.expectReservationFailed('Something went wrong. Please try again.');
  });

  // EDGE CASE: an impatient user double-clicks "Confirm Reservation".
  // A good page blocks the second click, so the restaurant gets ONE booking, not two.
  test('User who clicks Confirm twice makes only one booking', async ({ pom }) => {
    await pom.bookingPortalPage.fillBooking(booking);
    // The 2 means "click twice, fast". We get back every booking request the page sent.
    const sentRequests = await pom.bookingPortalPage.confirmReservationWithServerResponse(201, 2);
    // First check the user sees the confirmation (this also means the clicks are done).
    await pom.bookingPortalPage.expectReservationConfirmed(bookingSummary);
    // Then check exactly 1 request reached the server. If the page stopped blocking
    // the second click, this list would hold 2 requests and the test would fail.
    await pom.bookingPortalPage.expectBookingRequestCount(sentRequests, 1);
  });

  // RECOVERY: the server fails once, then works. Partners have short outages,
  // so the user must be able to try again and still get their booking.
  test('User can retry after the booking server fails', async ({ pom }) => {
    await pom.bookingPortalPage.fillBooking(booking);
    // First attempt: the fake server answers 500, and the user sees the error.
    await pom.bookingPortalPage.confirmReservationWithServerResponse(500);
    await pom.bookingPortalPage.expectReservationFailed('Something went wrong. Please try again.');
    // Second attempt: we fake the server again, now answering 201. Playwright uses the
    // NEWEST fake answer, so this click gets "saved" instead of the earlier 500.
    await pom.bookingPortalPage.confirmReservationWithServerResponse(201);
    await pom.bookingPortalPage.expectReservationConfirmed(bookingSummary);
  });
});
