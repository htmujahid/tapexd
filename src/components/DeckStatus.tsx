import type { Deck, Mode, Notice } from '../deck/deck';
import { isBlank } from '../deck/tapes';

interface Props {
  deck: Deck;
}

const NOTICES: Record<Notice, string> = {
  'no-tape': 'The deck is empty. Choose a tape from the shelf.',
  'door-open': 'The door is open. Press Eject again to close it.',
  'no-power': 'The power is off. Press Power to turn the deck on.',
  protected:
    'This tape is protected, so it can’t be recorded over. Put in a blank tape to record.',
  'no-microphone':
    'The deck can’t hear a microphone. Allow it in your browser, then press Record again.',
  'no-sound':
    'This song didn’t load. Check your connection, then press Play again.',
  'not-a-song':
    'One of those files isn’t a song this browser can play. Try an MP3 or M4A.',
  'tape-end': 'End of the tape. Press Rewind to go back to the start.',
};

const MOVING: Record<Exclude<Mode, 'stop'>, string> = {
  play: 'Playing',
  record: 'Recording on',
  rewind: 'Rewinding',
  forward: 'Winding on',
};

function describe(deck: Deck) {
  const notice = deck.notice();
  const tape = deck.tape();
  const mode = deck.mode();

  if (notice) return NOTICES[notice];
  if (!deck.power()) return NOTICES['no-power'];
  if (!tape) return NOTICES['no-tape'];
  if (deck.doorOpen()) {
    return 'Click the cassette to take it out, or press Eject to close the door.';
  }
  if (mode === 'record' && deck.paused()) {
    return 'Ready to record. Set the record level, then press Pause to start.';
  }
  if (deck.paused()) return 'Paused. Press Pause again to carry on.';
  if (mode !== 'stop') return `${MOVING[mode]} ${tape.title}.`;
  if (isBlank(tape)) {
    return 'Press Record to record your voice. Recordings last until you close the page.';
  }
  return `Press Play to hear ${tape.title}.`;
}

export default function DeckStatus(props: Props) {
  return (
    <p class="status-line" role="status">
      {describe(props.deck)}
    </p>
  );
}
