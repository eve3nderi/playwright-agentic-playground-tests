# Coverage Plan: Booking Portal: book a restaurant table

## Context
The Booking Portal (card 26, opened from the AI Playground) is a 4-step booking form that sends the booking to a server. It's the richest journey on the site and matches the target job (critical user journeys plus partner integrations). Only 2 tests exist so far. This plan lists every user-visible behaviour worth testing, so `/pw-new-test-cli` can write the tests one at a time. Rules were read from the page's live JS (`Restaurant-Booking/js/app.js`).

**Actor:** a visitor (no login; the site has no roles)
**Feature area:** Booking Portal, `Restaurant-Booking/index.html`, reached via "Open Booking Portal →"
**Primary goal:** the visitor books a table and sees a confirmation with a reference
**Files:** `tests/api/booking-portal.spec.ts` (existing) for server cases 10, 11, 21, 22 (all done); `tests/booking/booking-form.spec.ts` (new) for the form-rule cases.
**Existing related tests:** "User can book a table"; "Booking sends the user's details to the server"

## Assumptions
- Every test starts at the Playground and opens the portal via `PlaygroundPage.openBookingPortal()`; reuse `BookingPortalPage` in `playwright-utils/pages/booking-portal-page.ts` and `nextMonthIsoDate` in `playwright-utils/helpers/dates.ts`. `fillBooking` will need splitting into per-step methods for the validation tests.
- Dates: use next month, days 1–9 (never fully booked, never past). Per-date slot rule: day-of-month % 4 picks the booked slot (0 = 5 PM, 1 = 6 PM, 2 = 8 PM, 3 = 9 PM); 7:00 PM is always booked.
- Server success is faked (201) in every test that confirms, so no test depends on the live host.

## Test cases

### Happy path
1. **User can book a group table for 7 guests** — Group Booking works at its minimum size and shows the £20 deposit _(P1)_
   - Pre: success answer faked
   - Steps: 7 guests, Group Booking, date, time, details, Review, Confirm
   - Expect: deposit "£20" on step 1 and on review; confirmation shows "7 guests", "Group Booking"
2. **User can book private dining for 2 guests** — shows the £50 deposit _(P1)_
   - Expect: deposit "£50"; confirmation shows "Private Dining"
3. **User can make another reservation after booking** — restart resets the form _(P1)_
   - Steps: complete a booking, click "Make Another Reservation"
   - Expect: back on "Party & Table", party size empty, deposit "—", no table selected
4. **User can change their details from the review step** — Back keeps entered values and edits show on review _(P2)_
   - Steps: reach review, Back, change name, Review
   - Expect: review shows the new name; confirmation shows the new name

### Edge cases
5. **User can book a standard table for 6 guests** — upper limit of Standard Table is accepted _(P1)_
6. **User cannot choose a fully booked time** — 7:00 PM and the date's booked slot are disabled _(P1)_
   - Steps: pick next month's 5th
   - Expect: 7:00 PM and 6:00 PM disabled; 5:00, 8:00, 9:00 PM enabled
7. **User cannot pick days in a past month** — every day is disabled _(P2)_
   - Steps: on Date & Time, click "Previous month"
   - Expect: all day buttons disabled
8. **Changing the date clears a time that is now booked** — _(P2)_
   - Steps: next month's 5th, pick 5:00 PM, switch to the 4th (5 PM booked), continue
   - Expect: 5:00 PM disabled; error "Choose a date and an available time."
9. **User can enter a +44 phone number** — `+44 7700 900123` accepted, sent without spaces _(P2)_
10. **Clicking Confirm twice sends only one booking** — double-submit guard _(P1)_
    - Pre: success answer faked, slowed so the second click lands while the first is in progress
    - Expect: exactly one request to the server; one confirmation
11. **User sees a loading message while the booking is saved** — _(P2)_
    - Pre: success answer faked with a delay
    - Expect: "Confirming your reservation…" visible and Confirm disabled, then the confirmation

### Negative cases
12. **User sees an error when continuing without party size or table type** — _(P1)_
    - Expect: "Please select party size and booking type."; stays on step 1
13. **User sees an error when a standard table is booked for 7 guests** — _(P1)_
    - Expect: "Standard tables seat up to 6. Choose Group Booking for larger parties."
14. **User sees an error when a group booking is for 6 guests** — _(P1)_
    - Expect: "Group Booking is for parties of 7 or more. Choose Standard Table for up to 6 guests."
15. **User sees an error when private dining is for 1 guest** — _(P1)_
    - Expect: "Private Dining requires at least 2 guests."
16. **User sees an error when continuing without a date** — _(P1)_
    - Expect: "Enter a valid date (YYYY-MM-DD)."
17. **User sees an error when continuing without a time** — _(P1)_
    - Expect: "Choose a date and an available time."
18. **User sees errors when continuing with empty details** — all three field errors _(P1)_
    - Expect: "Full name required (first and last).", "Valid email required.", "Valid UK phone number required."
19. **User sees an error for each invalid detail** — one name only, email without a domain, non-UK phone _(P1)_
    - Expect: only the matching field error; stays on step 3
20. **User sees a field error as soon as they leave an invalid field** — blur validation _(P2)_
21. **User sees an error when the booking server fails** — faked 500 _(P0)_
    - Expect: "Something went wrong. Please try again."; Confirm enabled; no confirmation
22. **User can retry after the booking server fails** — 500 first, then 201 _(P1)_
    - Expect: error first; after the second Confirm, "Reservation confirmed!"

## Out of scope
- Typing a malformed date: the date box is read-only, so users can only pick from the calendar
- Login, roles, other users' bookings: the page has none
- Two tabs at once, or deep links into a step: the state lives only in memory, and there are no step URLs
- Exact reference value: random by design (already checked by pattern)

## Decisions (answered 2026-12-18)
- **Stale errors after Back:** skip. The input is unchanged, so the errors are still true for the user.
- **"Confirmed" without a server:** skip. Treated as the practice site's design (it has no real booking server).
- **Folder:** form-rule tests go in a new `tests/booking/booking-form.spec.ts`; update CLAUDE.md and the architecture rule for the new folder.
- **Case 19:** data-driven: one list of the 3 invalid details, with a loop creating a separate test for each.
- **Done already:** 10, 21, 22 (in `tests/api/booking-portal.spec.ts`). Remaining: 1–9, 11–20.

## Verification
- After each test is written: `npm run typecheck`, then the new test with `--repeat-each=5`, then `npm test` (only the expected `invisible-success` failure, plus any bug test you choose to keep failing on purpose)
- Run `/pw-test-audit` on each new test before committing
