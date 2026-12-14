const REFERENCE = 0.25;
const TOP = 3;
const RESPONSE = 0.3;
const SWEEP = 45;

export const MARKS = [-20, -10, -7, -5, -3, -1, 0, 1, 2, 3] as const;

// Where a reading in VU sits on the scale, from 0 to 1.
const placeOf = (vu: number) => 10 ** ((vu - TOP) / 20);

export const angleOf = (place: number) =>
  -SWEEP + Math.min(place, 1.04) * 2 * SWEEP;

export const markAngle = (vu: number) => angleOf(placeOf(vu));

export const levelToPlace = (level: number) => (level / REFERENCE) * placeOf(0);

// A real needle is slow: it takes about 0.3 seconds to reach a reading.
export const settle = (needle: number, target: number, seconds: number) => {
  const next =
    needle + (target - needle) * (1 - Math.exp((-seconds * 4) / RESPONSE));
  return Math.abs(next) < 0.0005 ? 0 : next;
};
