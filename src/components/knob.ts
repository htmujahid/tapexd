import { bindDrag, definePrimitive } from '@ui-sdk/core';
import { stepBy, stepFromKey } from '@ui-sdk/core/number';
import { createParts } from '@ui-sdk/solid/primitive';

interface Options {
  value: number;
  min: number;
  max: number;
  step: number;
  resetValue: number;
  onTurn: (value: number) => void;
}

const DRAG_LENGTH = 160;

const knob = definePrimitive({
  name: 'knob',
  options: {
    value: 'number',
    min: 'number',
    max: 'number',
    step: 'number',
    resetValue: 'number',
    onTurn: 'callback',
  },
  state: ({ value, min, max }: Options) => ({ value, min, max }),
  sync: ({ value, min, max }) => ({ value, min, max }),
  api: (context) => {
    let stop: (() => void) | undefined;
    const turnTo = (value: number) => {
      const { min, max, step, onTurn } = context.options();
      const stepped = Number((Math.round(value / step) * step).toFixed(4));
      const next = Math.min(max, Math.max(min, stepped));
      if (next !== context.store.get().value) onTurn(next);
    };
    context.onDestroy(() => stop?.());

    return {
      turnTo,
      grab(event: PointerEvent, element: HTMLElement) {
        if (event.button !== 0) return;
        stop?.();
        const { value, min, max } = context.store.get();
        stop = bindDrag(element, event, {
          onMove: ({ x, y }) => {
            const distance = event.clientY - y + (x - event.clientX);
            turnTo(value + (distance / DRAG_LENGTH) * (max - min));
          },
          onEnd: () => {},
        });
      },
      scroll(event: WheelEvent) {
        event.preventDefault();
        const { step } = context.options();
        turnTo(context.store.get().value - Math.sign(event.deltaY) * step);
      },
      step(event: KeyboardEvent) {
        const move = stepFromKey(event);
        if (!move) return;
        event.preventDefault();
        const { value, min, max } = context.store.get();
        turnTo(stepBy(value, move, { min, max, step: context.options().step }));
      },
      reset: () => turnTo(context.options().resetValue),
    };
  },
  slots: (slot) => ({
    root: slot({
      role: 'slider',
      focus: 'native',
      keys: [
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'PageUp',
        'PageDown',
        'Home',
        'End',
      ],
      attrs: (state) => ({
        type: 'button',
        'aria-valuenow': String(state.value),
        'aria-valuemin': String(state.min),
        'aria-valuemax': String(state.max),
      }),
      on: {
        pointerdown: (event, { el, api }) => api.grab(event, el!),
        wheel: (event, { api }) => api.scroll(event),
        keydown: (event, { api }) => api.step(event),
        dblclick: (_, { api }) => api.reset(),
      },
    }),
  }),
  agent: { actions: ['turnTo', 'reset'] },
});

export const { Root: Knob } = createParts(knob, { root: 'button' });
