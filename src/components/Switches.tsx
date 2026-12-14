import type { Deck } from '../deck/deck';
import type { Repeat, TapeType } from '../deck/settings';
import OnOffSwitch from './OnOffSwitch';
import SlideSwitch from './SlideSwitch';

interface Props {
  deck: Deck;
}

const TAPE_TYPES: readonly { value: TapeType; label: string; hint: string }[] =
  [
    { value: 'normal', label: 'Normal', hint: 'Plays the tape as it is.' },
    { value: 'chrome', label: 'Chrome', hint: 'Adds a little sparkle.' },
    { value: 'metal', label: 'Metal', hint: 'Adds the most sparkle.' },
  ];

const REPEAT: readonly { value: Repeat; label: string; hint: string }[] = [
  { value: 'off', label: 'Off', hint: 'Stops at the end of the tape.' },
  { value: 'one', label: 'One', hint: 'Winds back and plays the tape again.' },
  { value: 'all', label: 'All', hint: 'Changes to the next tape with a song.' },
];

const SOUND = [
  { value: 'stereo', label: 'Stereo', hint: 'Left and right as recorded.' },
  { value: 'mono', label: 'Mono', hint: 'The same sound on both sides.' },
] as const;

export default function Switches(props: Props) {
  return (
    <div class="switches">
      <SlideSwitch
        label="Tape type"
        value={props.deck.settings.tapeType}
        options={TAPE_TYPES}
        onChange={(value) => props.deck.change('tapeType', value)}
      />
      <SlideSwitch
        label="Repeat"
        value={props.deck.settings.repeat}
        options={REPEAT}
        onChange={(value) => props.deck.change('repeat', value)}
      />
      <SlideSwitch
        label="Sound"
        value={props.deck.settings.stereo ? 'stereo' : 'mono'}
        options={SOUND}
        onChange={(value) => props.deck.change('stereo', value === 'stereo')}
      />
      <OnOffSwitch
        label="Memory stop"
        on={props.deck.settings.memoryStop}
        onHint="Rewind stops where the counter is 000."
        offHint="Rewinds to the start of the tape."
        onChange={(on) => props.deck.change('memoryStop', on)}
      />
      <OnOffSwitch
        label="Noise reduction"
        on={props.deck.settings.noiseReduction}
        onHint="Takes the tape hiss away."
        offHint="Lets you hear the tape hiss."
        onChange={(on) => props.deck.change('noiseReduction', on)}
      />
      <OnOffSwitch
        label="Low cut"
        on={props.deck.settings.lowCut}
        onHint="Keeps rumble and hum out of your recording."
        offHint="Records everything the microphone hears."
        onChange={(on) => props.deck.change('lowCut', on)}
      />
    </div>
  );
}
