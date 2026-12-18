// TEST DATA FOR THE API INTERCEPT CARD

import path from 'path';
import { readRecordedJson } from '../helpers/har';
import type { User } from '../pages/api-intercept-component';

// The made-up user list our fake server sends back to the page.
export const users: User[] = [
  { id: 1, name: 'Ada Lovelace', email: 'ada@example.com', role: 'Admin' },
  { id: 2, name: 'Alan Turing', email: 'alan@example.com', role: 'Tester' },
];

// RECORD AND REPLAY
// A HAR file ("HTTP archive") is a saved copy of real network traffic. We recorded
// the REAL server's answer once and saved it here. Tests replay this file instead
// of contacting the server, so they get real data without hitting the site each run.
// path.resolve builds the full path from this file's folder, so it works from anywhere.
export const userListRecording = path.resolve(__dirname, 'hars/user-list.har');

// The users inside that recording, read straight from the file, so the data lives in
// ONE place. A function (not a fixed list) so the file is only read when a test runs.
// Note: while re-recording (UPDATE_HAR=1), this still reads the OLD recording, since the
// new one is saved when the test ends. If the real data changed, run the test once more.
export const readRecordedUsers = () => readRecordedJson<User[]>(userListRecording, '/api/user.json');
