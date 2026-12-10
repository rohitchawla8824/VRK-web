const center = 250;

function pointAt(angle: number, radius: number) {
  const radians = (angle - 90) * Math.PI / 180;
  return {
    x: (center + Math.cos(radians) * radius).toFixed(2),
    y: (center + Math.sin(radians) * radius).toFixed(2),
  };
}

function arcPath(start: number, end: number, radius: number) {
  const from = pointAt(start, radius);
  const to = pointAt(end, radius);
  return `M${from.x} ${from.y}A${radius} ${radius} 0 0 1 ${to.x} ${to.y}`;
}

const segmentStops = [15, 40, 75, 115, 146, 196, 224, 255, 285, 327, 375];
const frameSegments = segmentStops
  .slice(0, -1)
  .map((start, index) => {
    const end = segmentStops[index + 1];
    const path = arcPath(start + .35, end - .35, 221);
    return `<path d="${path}" stroke="url(#vrk-radar-metal)" stroke-width="17"/><path d="${path}" stroke="#fff" stroke-width="16" opacity="${index % 3 === 1 ? .13 : .025}"/>`;
  }).join('');

const frameTicks = Array.from({ length: 144 }, (_, index) => {
  const major = index % 6 === 0;
  const from = pointAt(index * 2.5, major ? 192 : 196);
  const to = pointAt(index * 2.5, 200);
  return `<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" stroke-width="${major ? 1.05 : .65}" opacity="${major ? .8 : .54}"/>`;
}).join('');

// Decorative sample targets, timed against the leading edge of the sweep.
const targets = [
  { angle: 67, radius: 163 },
  { angle: 135, radius: 132 },
  { angle: 235, radius: 154 },
  { angle: 321, radius: 136 },
].map(({ angle, radius }) => {
  const { x, y } = pointAt(angle, radius);
  return `<g transform="translate(${x} ${y})" style="--vrk-radar-turn:${angle / 360}">
    <circle r="20" fill="url(#vrk-radar-point-light)" opacity=".58"/>
    <circle class="vrk-radar-blip-glow" r="25" fill="url(#vrk-radar-point-light)"/>
    <circle class="vrk-radar-wave" r="13" fill="none" stroke="#ff284d" stroke-width="1"/>
    <circle r="19" fill="none" stroke="#ff284d" stroke-opacity=".64" stroke-width=".9"/>
    <circle r="12" fill="none" stroke="#ff6a80" stroke-opacity=".86" stroke-width="1"/>
    <circle r="5.1" fill="#fff6f7" stroke="#ff3856" stroke-width="1.6"/>
  </g>`;
}).join('');

const trailEnd = pointAt(-47, 206);
const rimAccents = [[293, 335], [201, 235], [80, 98], [258, 276]].map(([start, end]) =>
  arcPath(start, end, 212),
).join(' ');

export const heroRadar = `<div class="hero-radar" aria-hidden="true">
  <svg class="vrk-radar-svg" viewBox="0 0 500 500" width="500" height="500" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="vrk-radar-shadow"><stop offset=".68" stop-color="#111218" stop-opacity=".52"/><stop offset=".86" stop-color="#111218" stop-opacity=".23"/><stop offset="1" stop-color="#111218" stop-opacity="0"/></radialGradient>
      <pattern id="vrk-radar-grid-backdrop" width="64" height="64" x="250" y="250" patternUnits="userSpaceOnUse">
        <path d="M64 0H0V64" fill="none" stroke="#6c7380" stroke-width=".65"/>
        <rect x="0" y="0" width="4" height="4" fill="#a9adb7"/>
      </pattern>
      <radialGradient id="vrk-radar-grid-fade"><stop offset=".68" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
      <mask id="vrk-radar-grid-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="500" height="500"><circle cx="250" cy="250" r="250" fill="url(#vrk-radar-grid-fade)"/></mask>
      <linearGradient id="vrk-radar-metal" x1="70" y1="35" x2="425" y2="465" gradientUnits="userSpaceOnUse">
        <stop stop-color="#fbfbfc"/><stop offset=".17" stop-color="#c9ccd3"/><stop offset=".32" stop-color="#9095a1"/><stop offset=".54" stop-color="#edf0f4"/><stop offset=".7" stop-color="#696e79"/><stop offset=".86" stop-color="#bcbfc7"/><stop offset="1" stop-color="#626873"/>
      </linearGradient>
      <linearGradient id="vrk-radar-lip" x2=".32" y2="1">
        <stop stop-color="#24262c"/><stop offset=".24" stop-color="#636670"/><stop offset=".48" stop-color="#1c1e24"/><stop offset=".78" stop-color="#4b4f59"/><stop offset="1" stop-color="#acafb7"/>
      </linearGradient>
      <radialGradient id="vrk-radar-face" cx=".41" cy=".33" r=".72">
        <stop stop-color="#78777f"/><stop offset=".34" stop-color="#626168"/><stop offset=".7" stop-color="#45454d"/><stop offset=".91" stop-color="#34353d"/><stop offset="1" stop-color="#21232a"/>
      </radialGradient>
      <linearGradient id="vrk-radar-glass" x2=".64" y2=".92">
        <stop stop-color="#e7e9ed" stop-opacity=".28"/><stop offset=".58" stop-color="#e7e9ed" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="vrk-radar-trail" x1="100" y1="80" x2="250" y2="80" gradientUnits="userSpaceOnUse">
        <stop stop-color="#ff284d" stop-opacity=".025"/><stop offset=".34" stop-color="#cc0033" stop-opacity=".13"/><stop offset=".78" stop-color="#f70838" stop-opacity=".47"/><stop offset="1" stop-color="#ff1b43" stop-opacity=".72"/>
      </linearGradient>
      <linearGradient id="vrk-radar-ray" x1="250" y1="250" x2="250" y2="44" gradientUnits="userSpaceOnUse">
        <stop stop-color="#fff4f5"/><stop offset=".29" stop-color="#ff5471"/><stop offset=".86" stop-color="#ff2548"/><stop offset="1" stop-color="#ff7388" stop-opacity=".68"/>
      </linearGradient>
      <radialGradient id="vrk-radar-point-light">
        <stop stop-color="#ff284d" stop-opacity=".86"/><stop offset=".38" stop-color="#ff284d" stop-opacity=".46"/><stop offset="1" stop-color="#ff284d" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="vrk-radar-shield-edge" x1=".05" y1="0" x2=".83" y2="1">
        <stop stop-color="#ffffff"/><stop offset=".31" stop-color="#e5e7ed"/><stop offset=".57" stop-color="#a9adb8"/><stop offset=".79" stop-color="#5c606b"/><stop offset="1" stop-color="#c4c8ce"/>
      </linearGradient>
      <linearGradient id="vrk-radar-shield-face" x2=".8" y2="1">
        <stop stop-color="#878791"/><stop offset=".48" stop-color="#484852"/><stop offset="1" stop-color="#1b1d24"/>
      </linearGradient>
      <clipPath id="vrk-radar-screen"><circle cx="250" cy="250" r="206"/></clipPath>
    </defs>
    <rect width="500" height="500" fill="url(#vrk-radar-grid-backdrop)" mask="url(#vrk-radar-grid-mask)" opacity=".48"/>
    <ellipse cx="251" cy="270" rx="249" ry="232" fill="url(#vrk-radar-shadow)"/>
    <circle cx="250" cy="257" r="229" fill="#363943" stroke="#656873" stroke-width="1.3"/>
    <circle cx="250" cy="250" r="230" fill="#424650" stroke="#f1f2f4" stroke-width="1.3"/>
    <g fill="none">${frameSegments}</g>
    <circle cx="250" cy="250" r="228" fill="none" stroke="#f9fafc" stroke-opacity=".77"/>
    <circle cx="250" cy="250" r="212" fill="url(#vrk-radar-lip)" stroke="#303138" stroke-width="2.5"/>
    <circle cx="250" cy="250" r="207" fill="url(#vrk-radar-face)" stroke="#14161b" stroke-width="1.7"/>
    <g clip-path="url(#vrk-radar-screen)">
      <path d="M43 189C124 94 306 44 435 127L468 187C308 126 137 161 43 266Z" fill="url(#vrk-radar-glass)"/>
      <g fill="none" stroke="#191a20" stroke-width="4" stroke-opacity=".35" transform="translate(0 3)">
        <circle cx="250" cy="250" r="85"/><circle cx="250" cy="250" r="126"/><circle cx="250" cy="250" r="169"/>
      </g>
      <g fill="none" stroke="#f1f1f3" stroke-width="1.05" stroke-opacity=".82">
        <circle cx="250" cy="250" r="85"/><circle cx="250" cy="250" r="126"/><circle cx="250" cy="250" r="169"/>
        <path d="M42 250H458M250 42V458"/>
        <path d="M104 104l292 292M396 104 104 396" stroke-opacity=".3"/>
      </g>
      <g fill="#f6f7f8">
        <rect x="247.5" y="78.5" width="5" height="5"/><rect x="247.5" y="416.5" width="5" height="5"/>
        <rect x="121.5" y="247.5" width="5" height="5"/><rect x="373.5" y="247.5" width="5" height="5"/>
      </g>
      <g stroke="#e7e9ed" stroke-linecap="round">${frameTicks}</g>
      <g class="vrk-radar-shield">
        <path d="M250 165c21 13 45 23 72 27v37c0 43-23 76-72 102-49-26-72-59-72-102v-37c27-4 51-14 72-27Z" fill="#1b1920" opacity=".66" transform="translate(0 8)"/>
        <path d="M250 165c21 13 45 23 72 27v37c0 43-23 76-72 102-49-26-72-59-72-102v-37c27-4 51-14 72-27Z" fill="url(#vrk-radar-shield-edge)" stroke="#e9e9ef" stroke-width="1.2"/>
        <path d="M250 180c18 12 38 20 58 23v26c0 35-18 64-58 86-40-22-58-51-58-86v-26c20-3 40-11 58-23Z" fill="url(#vrk-radar-shield-face)" stroke="#22242b" stroke-width="2"/>
        <path d="M250 182v132c-40-23-57-48-57-85v-25c20-4 38-11 57-22Z" fill="#13151c" opacity=".26"/>
        <path d="M179 233c2 40 25 74 71 98 46-24 69-58 71-98" fill="none" stroke="#ff103e" stroke-width="5" opacity=".32"/>
        <path d="M179 233c2 40 25 74 71 98 46-24 69-58 71-98" fill="none" stroke="#ff3155" stroke-width="1.7"/>
      </g>
      <g class="vrk-radar-sweep">
        <path d="M250 250V44A206 206 0 0 0 ${trailEnd.x} ${trailEnd.y}Z" fill="url(#vrk-radar-trail)"/>
        <path d="M250 250V44" stroke="url(#vrk-radar-ray)" stroke-width="6" opacity=".29"/>
        <path d="M250 250V44" stroke="url(#vrk-radar-ray)" stroke-width="1.6"/>
      </g>
      ${targets}
    </g>
    <g class="vrk-radar-rim-light" fill="none" stroke-linecap="round">
      <path d="${rimAccents}" stroke="#f30031" stroke-width="12" opacity=".26"/>
      <path d="${rimAccents}" stroke="#ff284d" stroke-width="4.5"/>
      <path d="${rimAccents}" stroke="#ffe5e9" stroke-width="1.55"/>
    </g>
    <g fill="none" stroke-linecap="round">
      <circle cx="250" cy="250" r="46" fill="url(#vrk-radar-point-light)" opacity=".55"/>
      <circle cx="250" cy="250" r="24" stroke="#ff123c" stroke-width="5" opacity=".32"/>
      <circle cx="250" cy="250" r="24" stroke="#fff1f3" stroke-width="1.1"/>
      <circle cx="250" cy="250" r="13" stroke="#ff6880" stroke-width="1.2" stroke-opacity=".9"/>
      <path d="M213 250h74m-37-35v70" stroke="#ff173f" stroke-width="5" opacity=".44"/>
      <path d="M213 250h74m-37-35v70" stroke="#fff1f3" stroke-width="1.35"/>
      <circle cx="250" cy="250" r="2" fill="#fff"/>
    </g>
  </svg>
</div>`;
