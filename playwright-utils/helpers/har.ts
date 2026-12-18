import fs from 'fs';

// Reads the JSON answer stored in a HAR recording for the request whose address ends
// with `urlEnding`. Tests use this to know what the recorded server answered, so the
// expected data always matches the recording, even after it is re-recorded.
export function readRecordedJson<T>(recordingFile: string, urlEnding: string): T {
  const recording = JSON.parse(fs.readFileSync(recordingFile, 'utf8'));
  const entry = recording.log.entries.find((e: { request: { url: string } }) => e.request.url.endsWith(urlEnding));
  if (!entry) throw new Error(`No recorded request ending with ${urlEnding} in ${recordingFile}`);
  const { text, encoding } = entry.response.content;
  // Small text answers are stored as plain text; some are stored base64-encoded.
  return JSON.parse(encoding === 'base64' ? Buffer.from(text, 'base64').toString('utf8') : text);
}
