import type { Deck } from '../deck/deck';
import Counter from './Counter';
import Lamp from './Lamp';
import VuMeter from './VuMeter';

interface Props {
  deck: Deck;
}

export default function Readouts(props: Props) {
  const litFor = (mode: 'play' | 'record') => {
    if (props.deck.mode() !== mode) return undefined;
    return props.deck.paused() ? 'blink' : 'on';
  };

  return (
    <div class="readouts">
      <div class="readout-side">
        <span class="brand">tapexd</span>
        <Counter
          value={props.deck.counter()}
          onReset={() => props.deck.resetCounter()}
        />
        <div class="lamps">
          <Lamp label="Play" lit={litFor('play')} />
          <Lamp label="Record" lit={litFor('record')} red />
        </div>
      </div>
      <VuMeter channel="L" needle={props.deck.needles()[0]} />
      <VuMeter channel="R" needle={props.deck.needles()[1]} />
    </div>
  );
}
