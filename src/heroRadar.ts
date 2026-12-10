const center = 250;

function pointAt(angle: number, radius: number) {
  const radians = (angle - 90) * Math.PI / 180;
  return {
    x: (center + Math.cos(radians) * radius).toFixed(2),
    y: (center + Math.sin(radians) * radius).toFixed(2),
  };
}

const frameTicks = Array.from({ length: 60 }, (_, index) => {
  const major = index % 5 === 0;
  const from = pointAt(index * 6, major ? 202 : 205);
  const to = pointAt(index * 6, 210);
  return `<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" stroke-width="${major ? 1.3 : .8}" opacity="${major ? .76 : .42}"/>`;
}).join('');

// Decorative sample targets, timed against the leading edge of the sweep.
const targets = [
  { angle: 32, radius: 121 },
  { angle: 96, radius: 146 },
  { angle: 151, radius: 115 },
  { angle: 226, radius: 141 },
  { angle: 306, radius: 103 },
].map(({ angle, radius }) => {
  const { x, y } = pointAt(angle, radius);
  return `<g transform="translate(${x} ${y})" style="--vrk-radar-turn:${angle / 360}">
    <circle class="vrk-radar-wave" r="12" fill="none" stroke="#ff284d" stroke-width="1"/>
    <circle class="vrk-radar-blip-glow" r="19" fill="url(#vrk-radar-point-light)"/>
    <circle r="5.2" fill="#270c15" stroke="#ff284d" stroke-width="1.4"/>
    <circle r="2.5" fill="#ff5571"/>
    <circle cx="-.8" cy="-.9" r="1" fill="#ffd1da" opacity=".9"/>
  </g>`;
}).join('');

export const heroRadar = `<div class="hero-radar" aria-hidden="true">
  <svg class="vrk-radar-svg" viewBox="0 0 500 500" width="500" height="500" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="vrk-radar-shadow"><stop offset=".78" stop-color="#111218" stop-opacity=".32"/><stop offset="1" stop-color="#111218" stop-opacity="0"/></radialGradient>
      <linearGradient id="vrk-radar-metal" x1=".18" y1="0" x2=".84" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#f7f7f8"/><stop offset=".17" stop-color="#aaaab0"/><stop offset=".31" stop-color="#ededee"/><stop offset=".48" stop-color="#c5c5ca"/><stop offset=".71" stop-color="#69696f"/><stop offset=".92" stop-color="#bcbcc2"/><stop offset="1" stop-color="#74747b"/>
      </linearGradient>
      <linearGradient id="vrk-radar-lip" x2=".32" y2="1">
        <stop stop-color="#3b4048"/><stop offset=".45" stop-color="#16181e"/><stop offset="1" stop-color="#6c727d"/>
      </linearGradient>
      <radialGradient id="vrk-radar-face" cx=".41" cy=".33" r=".72">
        <stop stop-color="#49494f"/><stop offset=".56" stop-color="#111115"/><stop offset="1" stop-color="#1c1c20"/>
      </radialGradient>
      <linearGradient id="vrk-radar-glass" x2=".64" y2=".92">
        <stop stop-color="#e7e9ed" stop-opacity=".2"/><stop offset=".54" stop-color="#e7e9ed" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="vrk-radar-trail" x1="89" y1="0" x2="250" y2="0" gradientUnits="userSpaceOnUse">
        <stop stop-color="#c8102e" stop-opacity="0"/><stop offset=".45" stop-color="#c8102e" stop-opacity=".045"/><stop offset=".83" stop-color="#c8102e" stop-opacity=".22"/><stop offset="1" stop-color="#ef4d64" stop-opacity=".42"/>
      </linearGradient>
      <linearGradient id="vrk-radar-ray" x1="250" y1="250" x2="250" y2="58" gradientUnits="userSpaceOnUse">
        <stop stop-color="#c8102e" stop-opacity=".1"/><stop offset=".72" stop-color="#ef4d64"/><stop offset="1" stop-color="#ff7890" stop-opacity=".6"/>
      </linearGradient>
      <radialGradient id="vrk-radar-point-light">
        <stop stop-color="#ff284d" stop-opacity=".86"/><stop offset=".38" stop-color="#ff284d" stop-opacity=".46"/><stop offset="1" stop-color="#ff284d" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="vrk-radar-shield-edge" x1=".05" y1="0" x2=".83" y2="1">
        <stop stop-color="#f1f3f6"/><stop offset=".35" stop-color="#c4c8ce"/><stop offset=".6" stop-color="#5d626c"/><stop offset="1" stop-color="#aab0b9"/>
      </linearGradient>
      <linearGradient id="vrk-radar-shield-face" x2=".8" y2="1">
        <stop stop-color="#595e68"/><stop offset=".48" stop-color="#30343c"/><stop offset="1" stop-color="#171a20"/>
      </linearGradient>
      <radialGradient id="vrk-radar-lens" cx=".38" cy=".3" r=".7">
        <stop stop-color="#828995"/><stop offset=".38" stop-color="#363d48"/><stop offset=".65" stop-color="#161a21"/><stop offset="1" stop-color="#090b0f"/>
      </radialGradient>
      <clipPath id="vrk-radar-screen"><circle cx="250" cy="250" r="191"/></clipPath>
    </defs>
    <ellipse cx="250" cy="267" rx="248" ry="232" fill="url(#vrk-radar-shadow)"/>
    <circle cx="250" cy="253" r="226" fill="#24282f" stroke="#434952" stroke-width="2"/>
    <circle cx="250" cy="250" r="225" fill="url(#vrk-radar-metal)" stroke="#777e89" stroke-width="1.2"/>
    <circle cx="250" cy="250" r="221" fill="none" stroke="#f4f6f9" stroke-opacity=".55"/>
    <circle cx="250" cy="250" r="216" fill="url(#vrk-radar-lip)" stroke="#20232a" stroke-width="2"/>
    <g stroke="#e7e9ed" stroke-linecap="round">${frameTicks}</g>
    <circle cx="250" cy="250" r="198" fill="#15171c" stroke="#c4c8ce" stroke-opacity=".46" stroke-width="1.5"/>
    <circle cx="250" cy="250" r="191" fill="url(#vrk-radar-face)" stroke="#090b0f" stroke-width="2"/>
    <g clip-path="url(#vrk-radar-screen)">
      <path d="M58 205C128 81 299 51 426 142L456 200C293 142 157 178 63 269Z" fill="url(#vrk-radar-glass)"/>
      <g fill="none" stroke="#e7e9ed" stroke-width=".85" stroke-opacity=".22">
        <circle cx="250" cy="250" r="47"/><circle cx="250" cy="250" r="89"/><circle cx="250" cy="250" r="133"/><circle cx="250" cy="250" r="171"/>
        <path d="M59 250H441M250 59V441M115 115l270 270M385 115 115 385" stroke-dasharray="2 5"/>
      </g>
      <circle cx="250" cy="250" r="65" fill="none" stroke="#ef4d64" stroke-opacity=".2"/>
      <g class="vrk-radar-sweep">
        <path d="M250 250V58a192 192 0 0 0-161 87Z" fill="url(#vrk-radar-trail)"/>
        <path d="M250 250V58" stroke="url(#vrk-radar-ray)" stroke-width="8" opacity=".2"/>
        <path d="M250 250V58" stroke="url(#vrk-radar-ray)" stroke-width="1.8"/>
      </g>
      ${targets}
    </g>
    <g class="vrk-radar-rim-light" fill="none" stroke-linecap="round">
      <path d="M291 41A213 213 0 0 1 425 130M207 459A213 213 0 0 1 92 393" stroke="#cc0033" stroke-width="8" opacity=".18"/>
      <path d="M294 42A213 213 0 0 1 424 127M204 458A213 213 0 0 1 95 397" stroke="#ef4d64" stroke-width="1.7"/>
    </g>
    <g class="vrk-radar-shield">
      <path d="M252 188c17 11 34 17 55 22v43c0 31-20 53-55 71-35-18-55-40-55-71v-43c21-5 38-11 55-22Z" fill="#0c0e14" opacity=".64" transform="translate(0 7)"/>
      <path d="M250 183c17 11 34 17 55 22v43c0 31-20 53-55 71-35-18-55-40-55-71v-43c21-5 38-11 55-22Z" fill="url(#vrk-radar-shield-edge)" stroke="#282b33" stroke-width="2"/>
      <path d="M250 194c15 9 29 14 46 18v36c0 26-16 45-46 61-30-16-46-35-46-61v-36c17-4 31-9 46-18Z" fill="url(#vrk-radar-shield-face)" stroke="#151820" stroke-width="1.4"/>
      <path d="M205 213c17-4 30-10 45-19v115c-29-16-45-34-45-61Z" fill="#e7e9ed" opacity=".07"/>
      <path d="M215 265q13 25 35 37 22-12 35-37" fill="none" stroke="#ff284d" stroke-opacity=".73" stroke-width="1.4"/>
      <circle cx="250" cy="246" r="23" fill="#181b22" stroke="#89909b" stroke-width="1.6"/>
      <circle cx="250" cy="246" r="17" fill="url(#vrk-radar-lens)" stroke="#0c0e13" stroke-width="2"/>
      <circle cx="250" cy="246" r="8" fill="#12161d" stroke="#afb5bf" stroke-opacity=".56"/>
      <circle cx="247" cy="242" r="2.2" fill="#ff526c"/>
      <path d="M240 238a13 13 0 0 1 8-4" fill="none" stroke="#f1f3f6" stroke-opacity=".55" stroke-linecap="round"/>
    </g>
  </svg>
</div>`;
