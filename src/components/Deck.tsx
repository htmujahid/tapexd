import { createSignal, onSettled } from 'solid-js';
import type { Deck as DeckState } from '../deck/deck';
import CassetteBay from './CassetteBay';
import Dial from './Dial';
import Dials from './Dials';
import Jack from './Jack';
import PowerButton from './PowerButton';
import Readouts from './Readouts';
import Switches from './Switches';
import TransportKeys from './TransportKeys';

interface Props {
  deck: DeckState;
}

export default function Deck(props: Props) {
  let stage!: HTMLDivElement;
  let body!: HTMLElement;
  const [size, setSize] = createSignal({ scale: 1, height: 0 });

  // The deck is drawn at one fixed size, then scaled to the room it has.
  onSettled(() => {
    const fit = () => {
      const scale = stage.clientWidth / body.offsetWidth;
      setSize({ scale, height: body.offsetHeight * scale });
    };
    const observer = new ResizeObserver(fit);
    observer.observe(stage);
    observer.observe(body);
    fit();
    return () => observer.disconnect();
  });

  return (
    <div class="stage" ref={stage} style={{ height: `${size().height}px` }}>
      <section
        class="deck"
        ref={body}
        aria-label="Cassette deck"
        data-power={props.deck.power() ? '' : undefined}
        style={{ transform: `scale(${size().scale})` }}
      >
        <span class="cheek" />
        <div class="faceplate">
          <div class="side">
            <PowerButton deck={props.deck} />
            <Jack label="Mic" />
            <Jack label="Phones" />
          </div>
          <div class="transport">
            <CassetteBay deck={props.deck} />
            <TransportKeys deck={props.deck} />
          </div>
          <div class="panel">
            <Readouts deck={props.deck} />
            <div class="controls">
              <Switches deck={props.deck} />
              <Dials deck={props.deck} />
              <Dial
                deck={props.deck}
                name="output"
                label="Output level"
                hint="How loud the deck plays. Drag up or down."
                min={0}
                max={10}
                large
              />
            </div>
          </div>
        </div>
        <span class="cheek" />
        <span class="foot" />
        <span class="foot" />
      </section>
    </div>
  );
}
