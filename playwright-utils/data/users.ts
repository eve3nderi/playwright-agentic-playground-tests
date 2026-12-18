// TEST DATA FOR THE API INTERCEPT CARD
// The made-up user list our fake server sends back to the page.

import type { User } from '../pages/api-intercept-component';

export const users: User[] = [
  { id: 1, name: 'Ada Lovelace', email: 'ada@example.com', role: 'Admin' },
  { id: 2, name: 'Alan Turing', email: 'alan@example.com', role: 'Tester' },
];
