export function getVolume(buffer: Buffer, sensitivity = 5.0): number {
  let sum = 0;
  for (let i = 0; i < buffer.length; i += 2) {
    const sample = buffer.readInt16LE(i) / 32768.0;
    sum += sample * sample;
  }
  const rms = Math.sqrt(sum / (buffer.length / 2));
  return Math.min(rms * sensitivity * 10, 1.0);
}