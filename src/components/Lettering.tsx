import type {CSSProperties} from 'react';
import type {Drawing, Lettering as Shapes} from '../data/lettering';

function Letters({drawing, id, shape}: {drawing: Drawing; id: string; shape: 'wide' | 'tall'}) {
  const fill = id + '-' + shape;
  return (
    <svg
      aria-hidden="true"
      className={'lettering ' + shape}
      viewBox={`0 0 ${drawing.width} ${drawing.height}`}
      width={drawing.width}
      height={drawing.height}>
      <linearGradient id={fill} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2={drawing.height}>
        <stop offset="0.2" stopColor="var(--ink-top)" />
        <stop offset="1" stopColor="var(--ink-low)" />
      </linearGradient>
      {drawing.letters.map((d, index) => (
        <path key={index} d={d} fill={`url(#${fill})`} style={{'--i': index} as CSSProperties} />
      ))}
    </svg>
  );
}

/** One line on wide screens, a taller cut on upright ones. The heading text itself sits beside it for assistive tech. */
export function Lettering({shapes, id}: {shapes: Shapes; id: string}) {
  return (
    <>
      <Letters drawing={shapes.wide} id={id} shape="wide" />
      <Letters drawing={shapes.tall} id={id} shape="tall" />
    </>
  );
}
