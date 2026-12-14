export interface Tape {
  id: string;
  title: string;
  artist: string;
  // Seconds.
  length: number;
  // A sound file. Blank tapes have none.
  source?: string;
}

const BLANK_LENGTH = 300;

export const TAPES: readonly Tape[] = [
  {
    id: 'desert-evening',
    title: 'Desert Evening',
    artist: 'Sample music',
    length: 92.3,
    source: '/tapes/desert-evening.mp3',
  },
  {
    id: 'blank-a',
    title: 'Blank Tape A',
    artist: 'For your recordings',
    length: BLANK_LENGTH,
  },
  {
    id: 'blank-b',
    title: 'Blank Tape B',
    artist: 'For your recordings',
    length: BLANK_LENGTH,
  },
];

// A blank tape can be recorded on.
export const isBlank = (tape: Tape) => !tape.source;

export const tapeAfter = (
  tape: Tape,
  tapes: readonly Tape[],
): Tape | undefined =>
  tapes[(tapes.findIndex(({ id }) => id === tape.id) + 1) % tapes.length];

export const tapeFromFile = (file: File): Tape => ({
  id: crypto.randomUUID(),
  title: file.name.replace(/\.[^.]+$/, ''),
  artist: 'From your device',
  length: 0,
  source: URL.createObjectURL(file),
});

export function formatTime(seconds: number) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
