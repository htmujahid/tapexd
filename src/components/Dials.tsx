import type { Deck } from '../deck/deck';
import Dial from './Dial';

interface Props {
  deck: Deck;
}

export default function Dials(props: Props) {
  return (
    <div class="dials">
      <Dial
        deck={props.deck}
        name="recordLevel"
        label="Record level"
        hint="How loud the microphone goes onto the tape. Drag up or down."
        min={0}
        max={10}
        marks={['0', '', '10']}
      />
      <Dial
        deck={props.deck}
        name="pitch"
        label="Pitch"
        hint="Plays up to 10% slower or faster. Double-click for normal speed."
        min={-10}
        max={10}
        marks={['−', '0', '+']}
      />
      <Dial
        deck={props.deck}
        name="warmth"
        label="Warmth"
        hint="Rounds the sound off, like a tape recorded loud."
        min={0}
        max={10}
        marks={['0', '', '10']}
      />
      <Dial
        deck={props.deck}
        name="echo"
        label="Echo"
        hint="Puts the voices in a large hall."
        min={0}
        max={10}
        marks={['0', '', '10']}
      />
      <Dial
        deck={props.deck}
        name="bass"
        label="Bass"
        hint="Less or more of the low sounds. Double-click for the middle."
        min={-5}
        max={5}
        marks={['−', '0', '+']}
      />
      <Dial
        deck={props.deck}
        name="treble"
        label="Treble"
        hint="Less or more of the high sounds. Double-click for the middle."
        min={-5}
        max={5}
        marks={['−', '0', '+']}
      />
      <Dial
        deck={props.deck}
        name="balance"
        label="Balance"
        hint="Moves the sound left or right. Double-click for the middle."
        min={-5}
        max={5}
        marks={['L', '0', 'R']}
      />
    </div>
  );
}
