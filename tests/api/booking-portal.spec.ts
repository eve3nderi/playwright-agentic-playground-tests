import { test } from '../../playwright-utils/fixtures';
import { nextMonthIsoDate } from '../../playwright-utils/helpers/dates';
import type { Booking } from '../../playwright-utils/pages/booking-portal-page';

const booking: Booking = {
  partySize: '2',
  tableType: 'Standard Table',
  date: nextMonthIsoDate(5),
  time: '5:00 PM',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  phone: '07700 900123',
};

test.describe('Booking Portal', { tag: '@regression' }, () => {
  test.beforeEach(async ({ pom }) => {
    await pom.playgroundPage.open();
    await pom.playgroundPage.openBookingPortal();
  });

  test('User can book a table', async ({ pom }) => {
    await pom.bookingPortalPage.fillBooking(booking);
    await pom.bookingPortalPage.confirmReservationWithServerResponse(201);
    await pom.bookingPortalPage.expectReservationConfirmed([
      '2 guests',
      'Standard Table',
      `${booking.date} at 5:00 PM`,
      'Ada Lovelace',
    ]);
  });

  test("Booking sends the user's details to the server", async ({ pom }) => {
    await pom.bookingPortalPage.fillBooking(booking);
    const sentRequest = await pom.bookingPortalPage.confirmReservationWithServerResponse(201);
    // The page sends party size as text and the phone number without spaces.
    await pom.bookingPortalPage.expectReservationSentToServer(sentRequest, {
      partySize: '2',
      bookingType: 'Standard Table',
      date: booking.date,
      time: '5:00 PM',
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      phone: '07700900123',
    });
  });

  test('User sees an error when the booking server fails', async ({ pom }) => {
    await pom.bookingPortalPage.fillBooking(booking);
    await pom.bookingPortalPage.confirmReservationWithServerResponse(500);
    await pom.bookingPortalPage.expectReservationFailed('Something went wrong. Please try again.');
  });

  test('User can retry after the booking server fails', async ({ pom }) => {
    await pom.bookingPortalPage.fillBooking(booking);
    await pom.bookingPortalPage.confirmReservationWithServerResponse(500);
    await pom.bookingPortalPage.expectReservationFailed('Something went wrong. Please try again.');
    await pom.bookingPortalPage.confirmReservationWithServerResponse(201);
    await pom.bookingPortalPage.expectReservationConfirmed([
      '2 guests',
      'Standard Table',
      `${booking.date} at 5:00 PM`,
      'Ada Lovelace',
    ]);
  });
});
