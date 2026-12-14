import { Toggle } from '@ui-sdk/solid/toggle';
import { For } from 'solid-js';
import type { Deck } from '../deck/deck';
import Part from './Part';

interface Props {
  deck: Deck;
}

const KEYS = [
  {
    id: 'record',
    name: 'Record',
    hint: 'Records your microphone on a blank tape.',
    icon: 'M12 5A7 7 0 1 1 12 19 7 7 0 1 1 12 5Z',
  },
  {
    id: 'rewind',
    name: 'Rewind',
    hint: 'Winds back to the start.',
    icon: 'M12 5V19L3 12ZM21 5V19L12 12Z',
  },
  {
    id: 'play',
    name: 'Play',
    hint: 'Plays the tape.',
    icon: 'M7 4 20 12 7 20Z',
  },
  {
    id: 'forward',
    name: 'Forward',
    hint: 'Winds on to the end.',
    icon: 'M3 5 12 12 3 19ZM12 5 21 12 12 19Z',
  },
  {
    id: 'stop',
    name: 'Stop',
    hint: 'Stops the tape and lets the other keys up.',
    icon: 'M5 5H19V19H5Z',
  },
  {
    id: 'pause',
    name: 'Pause',
    hint: 'Holds the tape. Press it again to carry on.',
    icon: 'M6 5H10V19H6ZM14 5H18V19H14Z',
  },
  {
    id: 'eject',
    name: 'Eject',
    hint: 'Opens or closes the door.',
    icon: 'M12 5 20 14H4ZM4 16.5H20V19.5H4Z',
  },
] as const;

type Key = (typeof KEYS)[number];

function KeyBody(props: { of: Key }) {
  return (
    <>
      <span class="key-well">
        <span class="key-cap">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={props.of.icon} />
          </svg>
          <span class="key-light" />
        </span>
      </span>
      <span class="panel-label">{props.of.name}</span>
    </>
  );
}

export default function TransportKeys(props: Props) {
  const isDown = (id: Key['id']) =>
    id === 'pause' ? props.deck.paused() : props.deck.mode() === id;

  const press = (id: Key['id']) => {
    if (id === 'stop' || id === 'pause' || id === 'eject') props.deck[id]();
    else props.deck.press(id);
  };

  return (
    <div class="keys" role="group" aria-label="Tape keys">
      <For each={KEYS}>
        {(key) =>
          key.id === 'stop' || key.id === 'eject' ? (
            <Part
              class="key"
              name={key.name}
              hint={key.hint}
              onPress={() => press(key.id)}
            >
              <KeyBody of={key} />
            </Part>
          ) : (
            <Part
              class="key"
              name={key.name}
              hint={key.hint}
              render={(part) => (
                <Toggle
                  {...part}
                  data-key={key.id}
                  pressed={isDown(key.id)}
                  onPressedChange={(_, details) => {
                    details.cancel();
                    press(key.id);
                  }}
                >
                  <KeyBody of={key} />
                </Toggle>
              )}
            />
          )
        }
      </For>
    </div>
  );
}
