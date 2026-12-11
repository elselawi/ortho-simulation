/**
 * Small WAV helpers shared by the narration pipelines.
 *
 * The narrators only need the duration of a generated cue; reading the RIFF header in Node
 * avoids spawning ffprobe for every line.
 */
import { readFileSync } from 'node:fs';

/** Duration of a PCM WAV file, in seconds. */
export function wavDuration(path) {
  const buf = readFileSync(path);
  if (buf.toString('ascii', 0, 4) !== 'RIFF') throw new Error(`${path} is not a RIFF WAV`);
  let offset = 12;
  let byteRate = 0;
  while (offset + 8 <= buf.length) {
    const id = buf.toString('ascii', offset, offset + 4);
    const size = buf.readUInt32LE(offset + 4);
    if (id === 'fmt ') byteRate = buf.readUInt32LE(offset + 16);
    if (id === 'data') {
      if (!byteRate) throw new Error(`${path}: missing fmt chunk`);
      return size / byteRate;
    }
    offset += 8 + size + (size % 2);
  }
  throw new Error(`${path}: missing data chunk`);
}
