import { For, Show } from 'solid-js';

interface Props {
  x: number;
  y: number;
  angle: number;
  driven: boolean;
}

const TEETH = [0, 60, 120, 180, 240, 300];
const CLAMPS = [0, 120, 240];
const FINS = [30, 150, 270];

export default function Hub(props: Props) {
  return (
    <g transform={`translate(${props.x} ${props.y}) rotate(${props.angle})`}>
      <For each={CLAMPS}>
        {(turn) => (
          <path
            class="hub-clamp"
            d="M-5-38.5H5L3.5-31H-3.5Z"
            transform={`rotate(${turn})`}
          />
        )}
      </For>
      <circle class="hub-ring" r="30" />
      <circle class="hub-hole" r="22" />
      <For each={TEETH}>
        {(turn) => (
          <path
            class="hub-tooth"
            d="M-2.6-23H2.6V-14.5L0-13-2.6-14.5Z"
            transform={`rotate(${turn})`}
          />
        )}
      </For>
      <Show when={props.driven}>
        <For each={FINS}>
          {(turn) => (
            <path
              class="spindle-fin"
              d="M-2.4-17H2.4V0H-2.4Z"
              transform={`rotate(${turn})`}
            />
          )}
        </For>
        <circle class="spindle" r="9.5" />
        <circle class="spindle-tip" r="3.5" />
      </Show>
    </g>
  );
}
