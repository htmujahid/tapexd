import { Toggle } from '@ui-sdk/solid/toggle';
import type { Deck } from '../deck/deck';
import Part from './Part';

interface Props {
  deck: Deck;
}

export default function PowerButton(props: Props) {
  return (
    <div class="labelled">
      <Part
        class="round-button power"
        name="Power"
        hint="Turns the deck on or off."
        render={(part) => (
          <Toggle
            {...part}
            pressed={props.deck.power()}
            onPressedChange={() => props.deck.togglePower()}
          >
            <span class="power-light" />
          </Toggle>
        )}
      />
      <span class="panel-label">Power</span>
    </div>
  );
}
