import { Button } from '@ui-sdk/solid/button';
import { Show } from 'solid-js';
import type { Deck } from '../deck/deck';
import Cassette from './Cassette';

interface Props {
  deck: Deck;
}

function Well() {
  return (
    <>
      <div class="well-back">
        <span class="well-spindle" />
        <span class="well-spindle" />
        <span class="well-spring" data-side="left" />
        <span class="well-spring" data-side="right" />
        <span class="well-pin" data-side="left" />
        <span class="well-pin" data-side="right" />
        <span class="well-roller" data-side="left" />
        <span class="well-roller" data-side="right" />
        <span class="well-heads">
          <i />
          <i />
          <i />
        </span>
      </div>
      <span class="well-wall" data-side="top" />
      <span class="well-wall" data-side="bottom" />
      <span class="well-wall" data-side="left" />
      <span class="well-wall" data-side="right" />
    </>
  );
}

export default function CassetteBay(props: Props) {
  return (
    <div class="bay">
      <div class="bay-scene">
        <Well />
        <div class="door" data-open={props.deck.doorOpen() ? '' : undefined}>
          <span class="door-rail" data-side="left" />
          <span class="door-rail" data-side="right" />
          <span class="door-floor" />
          <Show when={props.deck.tape()} keyed>
            {(tape) => (
              <Button
                class="part door-cassette"
                aria-label={`Take out ${tape.title}`}
                disabled={!props.deck.doorOpen()}
                data-lifting={props.deck.lifting() ? '' : undefined}
                onClick={() => props.deck.takeOut()}
              >
                <span class="cassette-front">
                  <Cassette
                    tape={tape}
                    position={props.deck.position()}
                    driven={!props.deck.doorOpen()}
                  />
                </span>
                <span class="cassette-top" />
              </Button>
            )}
          </Show>
          <span class="door-lip" />
          <div class="door-front">
            <span class="door-glass" />
            <span class="door-band">
              <span class="door-screw" />
              Stereo cassette deck
              <span class="door-screw" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
