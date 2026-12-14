interface Props {
  label: string;
  lit?: 'on' | 'blink';
  red?: boolean;
}

export default function Lamp(props: Props) {
  return (
    <span class="lamp-row">
      <span
        class="lamp"
        data-lit={props.lit}
        data-red={props.red ? '' : undefined}
      />
      {props.label}
    </span>
  );
}
