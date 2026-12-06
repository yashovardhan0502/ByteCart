// Polyfill for newer Node.js versions (v22+) where SlowBuffer has been removed
import buffer from 'buffer';

if (!buffer.SlowBuffer) {
  buffer.SlowBuffer = buffer.Buffer;
}
