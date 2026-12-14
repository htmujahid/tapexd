import { createUniqueId, For } from 'solid-js';
import { HUB_RADIUS, reelsAt } from '../deck/reels';
import { isBlank, type Tape } from '../deck/tapes';
import Hub from './Hub';

interface Props {
  tape: Tape;
  position: number;
  // The spindles of the deck are through the hubs.
  driven?: boolean;
}

const HUB_Y = 127;
const LABEL_LETTERS = 27;
const SUPPLY_X = 115;
const TAKE_UP_X = 285;
const ROUND_HOLES = [128, 272];
const SQUARE_HOLES = [160, 240];
const GRIP_LINES = [84, 92, 100, 108, 116, 124, 132];
const GROOVES = [0.97, 0.9, 0.82, 0.73, 0.62];
const WINDOW_MARKS = [176, 188, 200, 212, 224];
const SCREWS = [
  { x: 12, y: 12 },
  { x: 388, y: 12 },
  { x: 12, y: 240 },
  { x: 388, y: 240 },
  { x: 200, y: 222 },
];

const fitLabel = (text: string) =>
  text.length > LABEL_LETTERS
    ? `${text.slice(0, LABEL_LETTERS - 1).trimEnd()}…`
    : text;

function Pack(props: { x: number; radius: number }) {
  return (
    <g transform={`translate(${props.x} ${HUB_Y})`}>
      <circle class="cassette-tape" r={props.radius} />
      <For each={GROOVES}>
        {(share) => <circle class="tape-groove" r={props.radius * share} />}
      </For>
      <circle class="hub-body" r={HUB_RADIUS} />
    </g>
  );
}

export default function Cassette(props: Props) {
  const clip = createUniqueId();
  const minutes = () => Math.ceil(props.tape.length / 60);
  const reels = () => reelsAt(props.position, props.tape.length);

  return (
    <svg
      class="cassette"
      viewBox="0 0 400 252"
      data-blank={isBlank(props.tape) ? '' : undefined}
      aria-hidden="true"
    >
      <clipPath id={clip}>
        <rect x="76" y="88" width="248" height="78" rx="39" />
      </clipPath>

      <rect class="cassette-shell" width="400" height="252" rx="11" />
      <rect fill="url(#shell-light)" width="400" height="252" rx="11" />
      <rect
        class="cassette-edge"
        x="1.5"
        y="1.5"
        width="397"
        height="249"
        rx="10"
      />
      <For each={GRIP_LINES}>
        {(y) => <path class="cassette-grip" d={`M5 ${y}H15M385 ${y}H395`} />}
      </For>

      <path class="cassette-foot" d="M76 251 91 202H309L324 251Z" />
      <path class="cassette-foot-light" d="M78 249 92.5 203.5H307.5" />
      <For each={ROUND_HOLES}>
        {(x) => <circle class="cassette-hole" cx={x} cy="231" r="8" />}
      </For>
      <For each={SQUARE_HOLES}>
        {(x) => (
          <rect
            class="cassette-hole"
            x={x - 6}
            y="226"
            width="12"
            height="12"
            rx="2"
          />
        )}
      </For>
      <For each={SCREWS}>
        {(screw) => (
          <g transform={`translate(${screw.x} ${screw.y})`}>
            <circle class="cassette-sink" r="7" />
            <circle class="cassette-screw" r="5" />
            <path
              class="cassette-slot"
              d="M-3.2 0H3.2M0-3.2V3.2"
              transform={`rotate(${screw.x + screw.y})`}
            />
          </g>
        )}
      </For>

      <rect
        class="cassette-recess"
        x="20.5"
        y="16.5"
        width="359"
        height="179"
        rx="8"
      />
      <rect
        class="cassette-label"
        x="24"
        y="20"
        width="352"
        height="172"
        rx="5"
      />
      <rect
        class="cassette-badge"
        x="36"
        y="30"
        width="26"
        height="30"
        rx="3"
      />
      <text class="cassette-side" x="49" y="53">
        A
      </text>
      <text class="cassette-title" x="72" y="47">
        {fitLabel(props.tape.title)}
      </text>
      <path class="cassette-line" d="M72 54.5H364M72 77.5H364" />
      <text class="cassette-artist" x="72" y="71">
        {props.tape.artist}
      </text>
      <text class="cassette-minutes" x="364" y="71">
        {minutes()} min
      </text>
      <text class="cassette-print" x="50" y="131">
        Stereo
      </text>
      <text class="cassette-print" x="350" y="131">
        Type I
      </text>
      <path class="cassette-stripe" d="M24 177H376" />
      <path class="cassette-stripe-thin" d="M24 186H376" />

      <g clip-path={`url(#${clip})`}>
        <rect class="cassette-window" x="76" y="88" width="248" height="78" />
        <Pack x={SUPPLY_X} radius={reels().supply.radius} />
        <Pack x={TAKE_UP_X} radius={reels().takeUp.radius} />
        <For each={WINDOW_MARKS}>
          {(x) => <path class="window-mark" d={`M${x} 152V166`} />}
        </For>
        <rect fill="url(#window-light)" x="76" y="88" width="248" height="78" />
      </g>
      <rect class="window-rim" x="73" y="85" width="254" height="84" rx="42" />
      <rect class="window-edge" x="76" y="88" width="248" height="78" rx="39" />
      <Hub
        x={SUPPLY_X}
        y={HUB_Y}
        angle={reels().supply.angle}
        driven={!!props.driven}
      />
      <Hub
        x={TAKE_UP_X}
        y={HUB_Y}
        angle={reels().takeUp.angle}
        driven={!!props.driven}
      />
    </svg>
  );
}
