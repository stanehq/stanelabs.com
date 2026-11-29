import { useId } from 'react';

/*
 * Abstract artwork for the wide promo cards, drawn as SVG. Decorative only.
 */

const LAYERS = 12;
const hexagon = (radius: number) =>
  Array.from({ length: 6 }, (_, corner) => {
    const angle = (Math.PI / 3) * corner - Math.PI / 6;
    return `${(Math.cos(angle) * radius).toFixed(1)},${(Math.sin(angle) * radius).toFixed(1)}`;
  }).join(' ');

/** Nested rounded hexagons, each turned a little further than the last, echoing the shape of the Stane mark. */
export function HexArt() {
  const id = useId();
  return (
    <svg className="promo-art" viewBox="0 0 640 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#3b7bdd" /><stop offset=".55" stopColor="#8b5cf6" /><stop offset="1" stopColor="#ec4899" />
        </linearGradient>
        <radialGradient id={`${id}-core`}>
          <stop stopColor="#fff" stopOpacity=".95" /><stop offset=".35" stopColor="#7aa8ff" stopOpacity=".7" /><stop offset="1" stopColor="#3b7bdd" stopOpacity="0" />
        </radialGradient>
        <filter id={`${id}-soft`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14" /></filter>
      </defs>
      <g transform="translate(440 210)">
        <circle r="210" fill={`url(#${id}-core)`} opacity=".4" filter={`url(#${id}-soft)`} />
        {Array.from({ length: LAYERS }, (_, index) => {
          const radius = 218 - index * 15.5;
          const fraction = index / (LAYERS - 1);
          return (
            <g key={index} transform={`rotate(${index * 5.2})`}>
              <polygon points={hexagon(radius)} fill={`url(#${id}-fill)`} fillOpacity={0.04 + fraction * 0.14} stroke={`url(#${id}-fill)`} strokeOpacity={0.1 + fraction * 0.16} strokeWidth="14" strokeLinejoin="round" />
              <polygon points={hexagon(radius)} fill="none" stroke="#fff" strokeOpacity={0.12 + fraction * 0.38} strokeWidth="1.4" strokeLinejoin="round" />
            </g>
          );
        })}
        <circle r="26" fill={`url(#${id}-core)`} />
      </g>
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
