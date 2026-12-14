import { Button } from '@ui-sdk/solid/button';
import { For } from 'solid-js';
import type { Deck } from '../deck/deck';
import { formatTime, isBlank, type Tape } from '../deck/tapes';
import AddSongs from './AddSongs';
import Cassette from './Cassette';

interface Props {
  deck: Deck;
}

export default function Shelf(props: Props) {
  const isLoaded = (tape: Tape) => props.deck.tape()?.id === tape.id;
  const details = (tape: Tape) => {
    if (isLoaded(tape)) return 'In the deck';
    if (!isBlank(tape)) return formatTime(tape.length);
    const recorded = props.deck.recordedOn(tape.id);
    return recorded
      ? `${formatTime(recorded)} recorded`
      : `${formatTime(tape.length)} empty`;
  };

  return (
    <section class="shelf" aria-label="Tapes">
      <For each={props.deck.tapes()}>
        {(tape) => (
          <Button
            class="part shelf-tape"
            disabled={isLoaded(tape)}
            onClick={() => void props.deck.insert(tape)}
          >
            <span class="shelf-slot">
              <Cassette tape={tape} position={props.deck.positionOf(tape.id)} />
            </span>
            <span class="shelf-title">{tape.title}</span>
            <span class="shelf-details">{details(tape)}</span>
          </Button>
        )}
      </For>
      <AddSongs onFiles={(files) => void props.deck.addSongs(files)} />
    </section>
  );
}
