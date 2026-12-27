import type {CSSProperties} from 'react';

/** Pixel buildings for the career skyline. Taller towers stand for longer stays; the crown changes with the kind. */
type Crown = 'mast' | 'steps' | 'dome' | 'twin';

function random(seed: number) {
  let state = seed * 2654435761;
  return () => {
    state = Math.imul(state ^ (state >>> 15), 2246822507) + 0x6d2b79f5;
    return ((state ^ (state >>> 13)) >>> 0) / 4294967296;
  };
}

const PITCH = 8;
const FLOOR = 10;
const BANKS = 9;

export function Tower({seed, columns, floors, crown}: {seed: number; columns: number; floors: number; crown: Crown}) {
  const next = random(seed);
  const banks = Array.from({length: BANKS}, () => '');
  let dark = '';
  let body = '';
  const top = 56;
  const wing = columns * PITCH + 4;
  const gap = 24;
  const width = crown === 'twin' ? wing * 2 + gap : wing;
  const height = floors * FLOOR + 6;

  function block(x: number, y: number, w: number, h: number) {
    body += `M${x} ${y}h${w}v${h}h${-w}z`;
  }
  function rise(x: number) {
    const mid = x + wing / 2;
    if (crown === 'mast') {
      block(x, top, wing, height);
      block(x + 8, top - 10, wing * 0.4, 10);
      block(x + 14, top - 40, 2, 32);
    } else if (crown === 'dome') {
      block(x, top, wing, height);
      block(x + 6, top - 6, wing - 12, 6);
      block(x + 12, top - 11, wing - 24, 5);
      block(mid - 1, top - 26, 2, 16);
    } else {
      block(x, top + 30, wing, height - 30);
      block(x + 4, top + 10, wing - 8, 22);
      block(x + 10, top - 6, wing - 20, 18);
      block(mid - 4, top - 18, 8, 14);
      block(mid - 1, top - 54, 2, 38);
    }
    for (let floor = 0; floor < floors; floor++) {
      const inset = crown === 'mast' || crown === 'dome' ? 0 : floor < 1 ? 2 : floor < 3 ? 1 : 0;
      for (let column = inset; column < columns - inset; column++) {
        const window = `M${x + 4 + column * PITCH} ${top + 6 + floor * FLOOR}h4v6h-4z`;
        if (next() < 0.64) banks[Math.floor(next() * BANKS)] += window;
        else dark += window;
      }
    }
  }
  rise(0);
  if (crown === 'twin') {
    rise(wing + gap);
    const deck = top + Math.round(floors * 0.42) * FLOOR;
    block(wing, deck, gap, 8);
    block(wing, deck + 3, gap, 2);
  }
  return (
    <svg
      aria-hidden="true"
      className="tower"
      viewBox={`0 0 ${width} ${height + top}`}
      width={width}
      height={height + top}
      style={{'--h': height + top} as CSSProperties}
      shapeRendering="crispEdges">
      <path className="tower-body" d={body} />
      <path className="tower-dark" d={dark} />
      {banks.map((d, index) => (
        <path key={index} className="tower-lit" d={d} />
      ))}
    </svg>
  );
}

/** A low, distant row of rooftops. */
export function Rooftops({width = 2400, seed = 7}: {width?: number; seed?: number}) {
  const next = random(seed);
  let d = '';
  for (let x = 0; x < width;) {
    const w = 14 + Math.floor(next() * 9) * 4;
    const h = 18 + Math.floor(next() * next() * 30) * 4;
    d += `M${x} 140v${-h}h${w}v${h}z`;
    if (next() > 0.8) d += `M${x + 6} ${140 - h}v-14h2v14z`;
    x += w + (next() > 0.7 ? 6 : 0);
  }
  return (
    <svg
      aria-hidden="true"
      className="rooftops"
      viewBox={`0 0 ${width} 140`}
      preserveAspectRatio="xMinYMax slice"
      shapeRendering="crispEdges">
      <path d={d} />
    </svg>
  );
}

/** Square cells inside one circle and outside another: a crescent, or a full disc without the second. */
function disc(cut: boolean) {
  let d = '';
  for (let y = 0; y < 18; y++)
    for (let x = 0; x < 18; x++)
      if (Math.hypot(x - 8.5, y - 8.5) < 8.8 && !(cut && Math.hypot(x - 5, y - 6.6) < 7.9)) d += `M${x} ${y}h1v1h-1z`;
  return d;
}

/** The night sky over the career street, with the moon that crosses it. In daylight it is the sun. */
export function NightSky() {
  const next = random(21);
  const stars = Array.from({length: 90}, () => {
    const size = next() > 0.82 ? 3 : 2;
    return `M${Math.floor(next() * 800) * 2} ${Math.floor(next() * 260) * 2}h${size}v${size}h-${size}z`;
  }).join('');
  return (
    <div className="night-sky" aria-hidden="true">
      <svg className="stars" viewBox="0 0 1600 520" preserveAspectRatio="xMidYMin slice" shapeRendering="crispEdges">
        <path d={stars} />
      </svg>
      <svg className="orb" viewBox="0 0 18 18" shapeRendering="crispEdges">
        <path className="moon" d={disc(true)} />
        <path className="sun" d={disc(false)} />
      </svg>
    </div>
  );
}
