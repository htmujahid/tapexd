import {
  createEffect,
  createMemo,
  createSignal,
  createStore,
  flush,
  onCleanup,
} from 'solid-js';
import { playClick } from '../audio/clicks';
import { createEngine } from '../audio/engine';
import { DEFAULTS, type Settings } from './settings';
import { isBlank, tapeAfter, tapeFromFile, TAPES, type Tape } from './tapes';
import { levelToPlace, settle } from './vu';

export type Mode = 'stop' | 'play' | 'record' | 'rewind' | 'forward';

export type Notice =
  | 'no-tape'
  | 'door-open'
  | 'no-power'
  | 'protected'
  | 'no-microphone'
  | 'no-sound'
  | 'not-a-song'
  | 'tape-end';

const WIND_SPEED = 25;
const DOOR_TIME = 560;
const LIFT_TIME = 420;

const wait = (milliseconds: number) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

export function createDeck() {
  const [settings, setSettings] = createStore<Settings>({ ...DEFAULTS });
  const [power, setPower] = createSignal(true);
  const [tapes, setTapes] = createSignal<readonly Tape[]>(TAPES);
  const [tape, setTape] = createSignal<Tape | null>(TAPES[0]);
  const [doorOpen, setDoorOpen] = createSignal(false);
  const [lifting, setLifting] = createSignal(false);
  const [mode, setMode] = createSignal<Mode>('stop');
  const [paused, setPaused] = createSignal(false);
  const [notice, setNotice] = createSignal<Notice | null>(null);
  const [positions, setPositions] = createSignal<Record<string, number>>({});
  const [recorded, setRecorded] = createSignal<Record<string, number>>({});
  const [counterStart, setCounterStart] = createSignal(0);
  const [needles, setNeedles] = createSignal<[number, number]>([0, 0]);

  const engine = createEngine(() => settings);
  const buffers = new Map<string, Promise<AudioBuffer>>();

  const positionOf = (id: string) => positions()[id] ?? 0;
  const recordedOn = (id: string) => recorded()[id] ?? 0;
  const position = createMemo(() => {
    const current = tape();
    return current ? positionOf(current.id) : 0;
  });

  const counter = createMemo(() => position() - counterStart());

  createEffect(
    () => ({ ...settings }),
    (next) => engine.apply(next),
  );

  const loadBuffer = (current: Tape) => {
    const ready = buffers.get(current.id);
    if (ready) return ready;
    const buffer = current.source
      ? fetch(current.source)
          .then((response) => {
            if (!response.ok) throw new Error(`Tape ${response.status}`);
            return response.arrayBuffer();
          })
          .then(engine.decode)
      : Promise.resolve(engine.blank(current.length));
    buffers.set(current.id, buffer);
    buffer.catch(() => buffers.delete(current.id));
    return buffer;
  };

  const moveTo = (to: number) => {
    const current = tape();
    if (!current) return;
    const next = Math.min(current.length, Math.max(0, to));
    setPositions((all) => ({ ...all, [current.id]: next }));
    if (mode() === 'record') {
      setRecorded((all) => ({
        ...all,
        [current.id]: Math.max(all[current.id] ?? 0, next),
      }));
    }
  };

  let frame = 0;
  let lastFrame = 0;

  const wind = (seconds: number) => {
    const from = position();
    const direction = mode() === 'rewind' ? -1 : 1;
    const to = from + direction * seconds * WIND_SPEED;
    const memory = counterStart();
    const stopsAtMemory =
      settings.memoryStop && memory > 0 && from > memory && to <= memory;
    const end = direction < 0 ? 0 : tape()!.length;

    if (stopsAtMemory || (to - end) * direction >= 0) {
      const again = replaying;
      moveTo(stopsAtMemory ? memory : end);
      halt(direction > 0 ? 'tape-end' : null);
      if (again) void start('play', false);
    } else {
      moveTo(to);
    }
  };

  // With Repeat on, the empty rest of a recorded tape is skipped.
  const recordingIsOver = () => {
    const current = tape();
    if (!current || settings.repeat === 'off' || mode() !== 'play')
      return false;
    const end = recordedOn(current.id);
    return end > 0 && position() >= end;
  };

  const tick = (now: number) => {
    const seconds = Math.min((now - lastFrame) / 1000, 0.1);
    lastFrame = now;

    if (mode() === 'rewind' || mode() === 'forward') {
      wind(seconds);
    } else {
      const reached = engine.position();
      if (reached !== undefined) moveTo(reached);
      if (recordingIsOver()) void finishPlaying();
    }

    const levels = engine.levels();
    const [left, right] = needles().map((needle, channel) =>
      settle(needle, power() ? levelToPlace(levels[channel]) : 0, seconds),
    );
    setNeedles([left, right]);
    flush();

    const resting = mode() === 'stop' && !left && !right;
    frame = resting ? 0 : requestAnimationFrame(tick);
  };

  const wake = () => {
    if (frame) return;
    lastFrame = performance.now();
    frame = requestAnimationFrame(tick);
  };

  // Loading a tape or opening the microphone takes time. A later key press
  // raises this number, so the earlier one knows to give up.
  let run = 0;
  // The tape is winding back on its own, to play again.
  let replaying = false;

  const settlePosition = () => {
    const reached = engine.position();
    if (reached !== undefined) moveTo(reached);
    engine.stop();
  };

  const halt = (reason: Notice | null = null) => {
    run++;
    replaying = false;
    settlePosition();
    engine.closeMicrophone();
    setMode('stop');
    setPaused(false);
    setNotice(reason);
    flush();
  };

  const stopWithClick = (reason: Notice | null) => {
    halt(reason);
    playClick('stop');
  };

  const fail = (reason: Notice) => {
    setNotice(reason);
    flush();
  };

  const start = async (next: 'play' | 'record', hold: boolean) => {
    const current = tape()!;
    const mine = ++run;
    settlePosition();
    if (next !== 'record') engine.closeMicrophone();
    setMode(next);
    setPaused(hold);
    setNotice(null);
    flush();
    wake();

    let buffer: AudioBuffer;
    try {
      buffer = await loadBuffer(current);
    } catch {
      if (mine === run) halt('no-sound');
      return;
    }
    if (mine !== run) return;

    if (next === 'record') {
      try {
        await engine.openMicrophone();
      } catch {
        if (mine === run) halt('no-microphone');
        return;
      }
      if (mine !== run) {
        if (mode() !== 'record') engine.closeMicrophone();
        return;
      }
    }

    if (hold) return;
    const atEnd = () =>
      next === 'record' ? stopWithClick('tape-end') : void finishPlaying();
    if (next === 'record') engine.record(buffer, position(), atEnd);
    else engine.play(buffer, position(), atEnd);
  };

  const finishPlaying = async () => {
    stopWithClick('tape-end');
    if (settings.repeat === 'one') {
      setMode('rewind');
      setNotice(null);
      flush();
      replaying = true;
      wake();
    }
    if (settings.repeat === 'all') {
      // A blank tape with nothing on it is passed over.
      const next = tapeAfter(
        tape()!,
        tapes().filter((each) => !isBlank(each) || recordedOn(each.id)),
      );
      if (!next) return;
      setPositions((all) => ({ ...all, [next.id]: 0 }));
      if ((await insert(next)) && !refusal()) void start('play', false);
    }
  };

  const refusal = (): Notice | null => {
    if (!power()) return 'no-power';
    if (!tape()) return 'no-tape';
    if (doorOpen()) return 'door-open';
    return null;
  };

  const press = (next: Exclude<Mode, 'stop'>) => {
    playClick('key');
    const refused = refusal();
    if (refused) return fail(refused);
    if (next === mode()) return;

    const current = tape()!;
    if (next === 'record' && !isBlank(current)) return fail('protected');
    if (next !== 'rewind' && position() >= current.length) {
      return halt('tape-end');
    }

    if (next === 'play' || next === 'record') {
      void start(next, paused());
      return;
    }
    halt();
    setMode(next);
    flush();
    wake();
  };

  // Each change at the door raises this number, which ends the one before it.
  let handling = 0;

  onCleanup(() => {
    handling++;
    cancelAnimationFrame(frame);
    halt();
  });

  const moveDoor = (open: boolean) => {
    halt();
    playClick('door');
    setDoorOpen(open);
    flush();
  };

  const liftOut = async (mine: number) => {
    setLifting(true);
    setNotice(null);
    flush();
    await wait(LIFT_TIME);
    if (mine !== handling) return;
    setTape(null);
    setLifting(false);
    setCounterStart(0);
    flush();
  };

  // Tells whether the tape went in, or something else was done at the door.
  const insert = async (next: Tape) => {
    const mine = ++handling;
    if (!doorOpen()) {
      moveDoor(true);
      await wait(DOOR_TIME);
      if (mine !== handling) return false;
    }
    if (tape()) {
      await liftOut(mine);
      if (mine !== handling) return false;
    }
    setTape(next);
    flush();
    await wait(LIFT_TIME);
    if (mine !== handling) return false;
    moveDoor(false);
    return true;
  };

  // Songs go on the shelf before the blank tapes. The first one also goes in.
  const addSongs = async (files: readonly File[]) => {
    const added: Tape[] = [];
    for (const file of files) {
      const song = tapeFromFile(file);
      try {
        const { duration } = await loadBuffer(song);
        added.push({ ...song, length: duration });
      } catch {
        URL.revokeObjectURL(song.source!);
      }
    }
    setTapes((all) => [
      ...all.filter((each) => !isBlank(each)),
      ...added,
      ...all.filter(isBlank),
    ]);
    flush();
    if (added.length) await insert(added[0]);
    if (added.length < files.length) fail('not-a-song');
  };

  return {
    settings,
    tapes,
    addSongs,
    power,
    tape,
    doorOpen,
    lifting,
    mode,
    paused,
    notice,
    position,
    positionOf,
    recordedOn,
    needles,
    counter,

    change<Name extends keyof Settings>(name: Name, value: Settings[Name]) {
      if (typeof value !== 'number') playClick('switch');
      setSettings((draft) => {
        draft[name] = value;
      });
    },

    press,

    stop() {
      playClick('stop');
      halt();
    },

    pause() {
      playClick('key');
      const refused = refusal();
      if (refused) return fail(refused);
      const current = mode();
      if (current === 'play' || current === 'record') {
        void start(current, !paused());
      } else if (current === 'stop') {
        setPaused(!paused());
      }
    },

    togglePower() {
      const on = !power();
      halt();
      playClick('switch');
      setPower(on);
      wake();
    },

    resetCounter() {
      playClick('switch');
      setCounterStart(position());
    },

    eject() {
      handling++;
      setLifting(false);
      moveDoor(!doorOpen());
    },

    takeOut() {
      if (doorOpen() && tape()) void liftOut(++handling);
    },

    insert,
  };
}

export type Deck = ReturnType<typeof createDeck>;
