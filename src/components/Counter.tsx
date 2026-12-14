import { For } from 'solid-js';
import Part from './Part';

interface Props {
  value: number;
  onReset: () => void;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
const WHEELS = [100, 10, 1];

// Each wheel only moves while the one to its right goes from 9 to 0.
function wheelPlace(value: number, unit: number) {
  const counted = ((value % 1000) + 1000) % 1000;
  if (unit === 1) return counted % 10;
  const carry = Math.max(0, (counted % unit) - (unit - 1));
  return (Math.floor(counted / unit) % 10) + carry;
}

export default function Counter(props: Props) {
  return (
    <div class="counter">
      <span class="panel-label">Counter</span>
      <div class="counter-row">
        <div
          class="counter-window"
          role="img"
          aria-label={`Counter at ${Math.floor(props.value)}`}
        >
          <For each={WHEELS}>
            {(unit) => (
              <span class="counter-wheel">
                <span
                  class="counter-digits"
                  style={{
                    transform: `translateY(${(-100 * wheelPlace(props.value, unit)) / DIGITS.length}%)`,
                  }}
                >
                  <For each={DIGITS}>{(digit) => <span>{digit}</span>}</For>
                </span>
              </span>
            )}
          </For>
        </div>
        <Part
          class="round-button counter-reset"
          name="Reset counter"
          hint="Sets the counter to 000 at this spot on the tape."
          onPress={props.onReset}
        />
      </div>
    </div>
  );
}
