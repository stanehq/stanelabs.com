import { useId } from 'react';

/*
 * Abstract artwork for the wide promo cards, drawn as SVG. Decorative only.
 */

// From the smallest square at the front to the largest at the back.
const STACK_COLOURS = ['#f2480f', '#f43a2f', '#f02a5c', '#e61b92', '#d213c8', '#a214ea', '#7a14ee', '#5a12da', '#3d0fb0', '#27097e', '#17094f', '#120e28'];
const PIVOT = { x: 330, y: 345 };

/** A fan of rounded squares, from orange through magenta to deep violet, with a glittery finish. */
export function StackArt() {
  const id = useId();
  const squares = (paint: (index: number, size: number) => string) =>
    [...STACK_COLOURS.keys()].reverse().map(index => {
      const size = 76 + index * 54;
      return (
        <rect
          key={index} x="0" y={-size} width={size} height={size} rx={size * 0.2}
          transform={`translate(${PIVOT.x} ${PIVOT.y}) rotate(${22 - index * 8.5})`}
          fill={paint(index, size)} stroke="rgba(255,255,255,.22)" strokeWidth="1.5"
        />
      );
    });
  return (
    <svg className="promo-art" viewBox="0 0 640 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <filter id={`${id}-glitter`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.15" numOctaves="1" seed="4" />
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 10 -6.8" />
        </filter>
        <mask id={`${id}-mask`}>{squares(() => '#fff')}</mask>
        <linearGradient id={`${id}-gloss`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff" stopOpacity=".16" /><stop offset=".6" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      {squares(index => STACK_COLOURS[index])}
      {squares(() => `url(#${id}-gloss)`)}
      <rect width="640" height="420" filter={`url(#${id}-glitter)`} mask={`url(#${id}-mask)`} opacity=".55" />
    </svg>
  );
}

/** Large overlapping rounded shapes in red and orange over a deep violet field. */
export function ShapesArt() {
  const id = useId();
  return (
    <svg className="promo-art" viewBox="0 0 640 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-hot`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ee4d2d" /><stop offset="1" stopColor="#a8197c" /></linearGradient>
        <linearGradient id={`${id}-warm`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#c8302f" /><stop offset="1" stopColor="#8a1470" /></linearGradient>
      </defs>
      <polygon points="150,0 330,0 250,420 70,420" fill="rgba(190,60,170,.16)" />
      <rect x="360" y="-90" width="360" height="290" rx="96" transform="rotate(12 540 55)" fill={`url(#${id}-hot)`} />
      <rect x="250" y="150" width="520" height="360" rx="118" transform="rotate(-7 510 330)" fill={`url(#${id}-warm)`} />
      <rect x="520" y="-40" width="250" height="380" rx="90" transform="rotate(-16 645 150)" fill={`url(#${id}-hot)`} opacity=".55" />
    </svg>
  );
}
