// BOOKING FORM RULES
// These tests check the rules INSIDE the booking form: what the user sees when they
// pick something the form doesn't allow. No server is involved: the form checks the
// choices itself before moving on. (Tests that fake the booking server live in
// tests/api/booking-portal.spec.ts.)

// `test` is our own version of Playwright's test, which gives every test the `pom`
// helper (the page manager: one place to reach every page object).
import { test } from '../../playwright-utils/fixtures';
// The list of party size + table type combinations the form must reject, each with
// the error the user should see (see the comments in that file).
import { rejectedPartyChoices } from '../../playwright-utils/data/booking';

test.describe('Booking Form', { tag: '@regression' }, () => {
  // Before EVERY test: start on the Playground home page and click through to the
  // Booking Portal, like a real user.
  test.beforeEach(async ({ pom }) => {
    await pom.playgroundPage.open();
    await pom.playgroundPage.openBookingPortal();
  });

  // STEP 1: the user clicks "Choose Date & Time →" without choosing anything.
  test('User sees an error when continuing without party size or table type', async ({ pom }) => {
    // No party size and no table type: both are left out on purpose.
    await pom.bookingPortalPage.choosePartyAndTable();
    await pom.bookingPortalPage.expectStillOnPartyAndTable('Please select party size and booking type.');
  });

  // STEP 1: party sizes that don't fit the chosen table type.
  // DATA-DRIVEN: this loop creates ONE SEPARATE TEST for each entry in
  // rejectedPartyChoices, so each shows up on its own in the report, with its own
  // title (e.g. "...Standard Table for 7 guests"). If one fails, the others still run.
  for (const { partySize, tableType, error } of rejectedPartyChoices) {
    // "guest" for 1, "guests" otherwise, so the title reads as proper English.
    test(`User sees an error when booking ${tableType} for ${partySize} ${partySize === '1' ? 'guest' : 'guests'}`, async ({ pom }) => {
      await pom.bookingPortalPage.choosePartyAndTable(partySize, tableType);
      await pom.bookingPortalPage.expectStillOnPartyAndTable(error);
    });
  }
});
