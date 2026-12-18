// TEST DATA FOR THE BOOKING PORTAL
// All booking values live here, in one place (the project's "test data" rule).
// If a value changes, we fix it once here instead of hunting through every test.

import { nextMonthIsoDate } from '../helpers/dates';
import type { Booking } from '../pages/booking-portal-page';

// What the user types into the form.
export const booking: Booking = {
  partySize: '2',               // chosen from the "Party size" dropdown
  tableType: 'Standard Table',  // Standard Table seats up to 6, so 2 guests is allowed
  date: nextMonthIsoDate(5),    // the 5th of next month, e.g. "2027-01-05"
  time: '5:00 PM',              // 5:00 PM is always free on the 5th of a month
  name: 'Ada Lovelace',         // the form needs a first AND last name
  email: 'ada@example.com',
  phone: '07700 900123',        // typed WITH a space, like a real user would
};

// What the user should see on the success screen, in order:
// party, table type, date and time, name.
export const bookingSummary = [
  `${booking.partySize} guests`,
  booking.tableType,
  `${booking.date} at ${booking.time}`,
  booking.name,
];

// The exact data the page should send to the booking server.
// Most values are what the user typed, but two are changed by the page:
//  - partySize stays text ('2'), it is not turned into a number (2)
//  - the phone number has its space removed
// These are written out on purpose (not worked out with code), so the test
// pins the exact format the partner expects.
export const bookingSentData = {
  partySize: '2',
  bookingType: booking.tableType,
  date: booking.date,
  time: booking.time,
  name: booking.name,
  email: booking.email,
  phone: '07700900123',
};
