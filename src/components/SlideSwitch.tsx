import { Radio, RadioGroup } from '@ui-sdk/solid/radio';
import { For } from 'solid-js';
import Part from './Part';

interface Option<Value extends string> {
  value: Value;
  label: string;
  hint: string;
}

interface Props<Value extends string> {
  label: string;
  value: Value;
  options: readonly Option<Value>[];
  onChange: (value: Value) => void;
}

export default function SlideSwitch<Value extends string>(props: Props<Value>) {
  const place = () =>
    props.options.findIndex((option) => option.value === props.value) /
    (props.options.length - 1);

  return (
    <div class="labelled">
      <RadioGroup<Value>
        class="switch"
        aria-label={props.label}
        value={props.value}
        onValueChange={(value) => value && props.onChange(value)}
      >
        <For each={props.options}>
          {(option) => (
            <Part
              class="switch-option"
              name={option.label}
              hint={option.hint}
              render={(part) => (
                <Radio {...part} value={option.value}>
                  {option.label}
                </Radio>
              )}
            />
          )}
        </For>
        <span class="switch-slot" aria-hidden="true">
          <span class="switch-grip" style={{ '--place': String(place()) }} />
        </span>
      </RadioGroup>
      <span class="panel-label">{props.label}</span>
    </div>
  );
}
