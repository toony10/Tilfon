// The two notes a telephone plays for each key: one for its row, one for its
// column. These are the real frequencies, in hertz.
const ROWS = [697, 770, 852, 941];
const COLUMNS = [1209, 1336, 1477];
const LAYOUT = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "+", "0", "back"];

let audio: AudioContext | undefined;

export function playTone(key: string) {
  const digit = /[٠-٩]/.test(key) ? String(key.charCodeAt(0) & 0xf) : key;
  const place = LAYOUT.indexOf(digit);
  if (place < 0) return;
  audio ??= new AudioContext();
  const start = audio.currentTime;
  const volume = audio.createGain();
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(0.06, start + 0.01);
  volume.gain.setValueAtTime(0.06, start + 0.12);
  volume.gain.linearRampToValueAtTime(0, start + 0.16);
  volume.connect(audio.destination);
  for (const frequency of [ROWS[Math.floor(place / 3)], COLUMNS[place % 3]]) {
    const note = audio.createOscillator();
    note.frequency.value = frequency ?? 0;
    note.connect(volume);
    note.start(start);
    note.stop(start + 0.17);
  }
}
