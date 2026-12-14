import { For, Show } from 'solid-js';
import type { Deck } from '../deck/deck';
import { DEFAULTS, type Settings } from '../deck/settings';
import { Knob } from './knob';
import Part from './Part';

interface Props {
  deck: Deck;
  name: {
    [Name in keyof Settings]: Settings[Name] extends number ? Name : never;
  }[keyof Settings];
  label: string;
  hint: string;
  min: number;
  max: number;
  large?: boolean;
  // Printed at the left end, the middle and the right end of a small dial.
  marks?: readonly [string, string, string];
}

const SWEEP = 135;
const TICKS = Array.from({ length: 31 }, (_, index) => index);

const tickAngle = (tick: number) => -SWEEP + (tick / 30) * 2 * SWEEP;

export default function Dial(props: Props) {
  const radius = () => (props.large ? 66 : 26);
  const half = () => radius() + (props.large ? 36 : 22);
  const value = () => props.deck.settings[props.name];
  const tickOf = (at: number) =>
    ((at - props.min) / (props.max - props.min)) * 30;
  const angle = () => tickAngle(tickOf(value()));

  // The ticks between the rest position and the pointer are printed darker.
  const isPassed = (tick: number) => {
    const rest = tickOf(Math.max(0, props.min));
    const now = tickOf(value());
    return tick >= Math.min(rest, now) && tick <= Math.max(rest, now);
  };

  const textAt = (tick: number) => {
    const radians = (tickAngle(tick) * Math.PI) / 180;
    const reach = radius() + (props.large ? 29 : 21);
    return { x: Math.sin(radians) * reach, y: -Math.cos(radians) * reach + 5 };
  };
  const printed = (tick: number) => {
    if (props.marks) return tick % 15 ? '' : props.marks[tick / 15];
    return tick % 6 ? '' : String(tick / 3);
  };
  const tickLength = (tick: number) => {
    if (!props.large) return 5;
    return tick % 3 ? 7 : 11;
  };

  return (
    <div
      class="labelled"
      style={{ '--radius': `${radius()}px`, '--half': `${half()}px` }}
    >
      <div class="dial">
        <svg
          viewBox={`${-half()} ${-half()} ${half() * 2} ${half() * 2}`}
          aria-hidden="true"
        >
          <For each={TICKS}>
            {(tick) => (
              <>
                <path
                  class={['dial-tick', { passed: isPassed(tick) }]}
                  d={`M0 ${-radius() - 7}v${-tickLength(tick)}`}
                  transform={`rotate(${tickAngle(tick)})`}
                />
                <Show when={printed(tick)}>
                  <text x={textAt(tick).x} y={textAt(tick).y}>
                    {printed(tick)}
                  </text>
                </Show>
              </>
            )}
          </For>
        </svg>
        <Part
          class="knob"
          name={props.label}
          hint={props.hint}
          render={(part) => (
            <Knob
              {...part}
              value={value()}
              min={props.min}
              max={props.max}
              step={0.5}
              resetValue={DEFAULTS[props.name]}
              onTurn={(next) => props.deck.change(props.name, next)}
            >
              <span
                class="knob-grip"
                style={{ transform: `rotate(${angle()}deg)` }}
              />
              <span class="knob-cap" />
              <span
                class="knob-pointer"
                style={{ transform: `rotate(${angle()}deg)` }}
              />
            </Knob>
          )}
        />
      </div>
      <span class="panel-label">{props.label}</span>
    </div>
  );
}
