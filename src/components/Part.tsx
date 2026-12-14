import type { ComponentProps, JSX } from '@solidjs/web';
import { Tooltip, TooltipContent, TooltipTrigger } from '@ui-sdk/solid/tooltip';

interface Props {
  name: string;
  hint: string;
  class: string;
  render?: ComponentProps<typeof TooltipTrigger>['render'];
  onPress?: () => void;
  children?: JSX.Element;
}

export default function Part(props: Props) {
  return (
    <Tooltip delay={400}>
      <TooltipTrigger
        class={['part', props.class]}
        aria-label={props.name}
        render={props.render}
        onClick={() => props.onPress?.()}
      >
        {props.children}
      </TooltipTrigger>
      <TooltipContent class="part-hint">{props.hint}</TooltipContent>
    </Tooltip>
  );
}
