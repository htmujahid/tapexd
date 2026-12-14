import { For } from 'solid-js';
import { angleOf, markAngle, MARKS } from '../deck/vu';

interface Props {
  channel: string;
  needle: number;
}

const RADIUS = 96;

const pointAt = (angle: number) => {
  const radians = (angle * Math.PI) / 180;
  return `${RADIUS * Math.sin(radians)} ${-RADIUS * Math.cos(radians)}`;
};

const arc = (from: number, to: number) =>
  `M${pointAt(from)}A${RADIUS} ${RADIUS} 0 0 1 ${pointAt(to)}`;

export default function VuMeter(props: Props) {
  return (
    <svg class="vu-meter" viewBox="-108 -134 216 114" aria-hidden="true">
      <path class="vu-arc" d={arc(angleOf(0), markAngle(0))} />
      <path class="vu-arc vu-over" d={arc(markAngle(0), angleOf(1))} />
      <For each={MARKS}>
        {(mark) => (
          <g
            class={['vu-mark', { 'vu-over': mark > 0 }]}
            transform={`rotate(${markAngle(mark)})`}
          >
            <path d={`M0 ${-RADIUS}V${-RADIUS - 8}`} />
            <text y={-RADIUS - 13}>{Math.abs(mark)}</text>
          </g>
        )}
      </For>
      <text class="vu-name" y="-52">
        VU
      </text>
      <text class="vu-channel" x="-92" y="-32">
        {props.channel}
      </text>
      <g transform="translate(2 3)">
        <path
          class="vu-shadow"
          d="M0 0V-104"
          transform={`rotate(${angleOf(props.needle)})`}
        />
      </g>
      <path
        class="vu-needle"
        d="M0 0V-104"
        transform={`rotate(${angleOf(props.needle)})`}
      />
      <circle class="vu-pivot" r="32" />
    </svg>
  );
}
