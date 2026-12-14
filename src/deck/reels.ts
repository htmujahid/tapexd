export const HUB_RADIUS = 44;
const FULL_RADIUS = 100;
const TURNS_PER_SECOND = 0.4;

export interface Reel {
  // How far the wound tape reaches from the middle of the hub.
  radius: number;
  // Degrees. Both reels turn counterclockwise while the tape plays.
  angle: number;
}

const woundRadius = (share: number) =>
  Math.sqrt(HUB_RADIUS ** 2 + share * (FULL_RADIUS ** 2 - HUB_RADIUS ** 2));

// The same length of tape turns a thin reel further than a full one.
export function reelsAt(position: number, length: number) {
  const share = Math.min(1, Math.max(0, position / length));
  const degrees =
    (360 * TURNS_PER_SECOND * length) / (FULL_RADIUS - HUB_RADIUS);
  const supply = woundRadius(1 - share);
  const takeUp = woundRadius(share);

  return {
    supply: { radius: supply, angle: -degrees * (FULL_RADIUS - supply) },
    takeUp: { radius: takeUp, angle: -degrees * (takeUp - HUB_RADIUS) },
  } satisfies Record<string, Reel>;
}
