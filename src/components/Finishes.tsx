// The metal gradients that every drawing on the page shares.
export default function Finishes() {
  return (
    <svg class="finishes" aria-hidden="true">
      <linearGradient id="steel" x2="0.5" y2="1">
        <stop offset="0" stop-color="#f7f7f5" />
        <stop offset="0.5" stop-color="#b9bbb8" />
        <stop offset="1" stop-color="#7f8280" />
      </linearGradient>
      <linearGradient id="paper" x2="0.2" y2="1">
        <stop offset="0" stop-color="#fbf5e6" />
        <stop offset="1" stop-color="#e6dcc3" />
      </linearGradient>
      <radialGradient id="tape-pack">
        <stop offset="0.4" stop-color="#2f2520" />
        <stop offset="0.62" stop-color="#5b473c" />
        <stop offset="0.75" stop-color="#3d3029" />
        <stop offset="0.9" stop-color="#57443a" />
        <stop offset="1" stop-color="#2a201b" />
      </radialGradient>
      <linearGradient id="shell-light" x2="0.35" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity="0.3" />
        <stop offset="0.35" stop-color="#fff" stop-opacity="0.04" />
        <stop offset="1" stop-color="#000" stop-opacity="0.3" />
      </linearGradient>
      <linearGradient id="window-light" x2="0.25" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity="0.32" />
        <stop offset="0.45" stop-color="#fff" stop-opacity="0.05" />
        <stop offset="1" stop-color="#fff" stop-opacity="0" />
      </linearGradient>
    </svg>
  );
}
