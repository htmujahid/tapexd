import SlideSwitch from './SlideSwitch';

interface Props {
  label: string;
  on: boolean;
  onHint: string;
  offHint: string;
  onChange: (on: boolean) => void;
}

export default function OnOffSwitch(props: Props) {
  return (
    <SlideSwitch<'on' | 'off'>
      label={props.label}
      value={props.on ? 'on' : 'off'}
      options={[
        { value: 'on', label: 'On', hint: props.onHint },
        { value: 'off', label: 'Off', hint: props.offHint },
      ]}
      onChange={(value) => props.onChange(value === 'on')}
    />
  );
}
