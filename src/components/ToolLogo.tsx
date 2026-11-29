import { useId } from 'react';

/** Two overlapping gradient shapes per tone, behind a black tile with a monogram, like a product logo. */
const TONES = [
  { back: ['#1f6bff', '#00d4ff'], front: ['#ff2d6f', '#ff8a00'] },
  { back: ['#8b5cf6', '#ff3dbd'], front: ['#ff7a00', '#ffd000'] },
  { back: ['#ff2d95', '#ffb400'], front: ['#00d68f', '#00b7ff'] },
] as const;

/** A decorative logo tile for a specialty; `tone` picks the colours and `code` the two-letter monogram. */
export function ToolLogo({ tone, code }: { tone: 0 | 1 | 2; code: string }) {
  const id = useId();
  const { back, front } = TONES[tone];
  return (
    <svg className="tool-logo" viewBox="0 0 72 72" width="72" height="72" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-back`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={back[0]} /><stop offset="1" stopColor={back[1]} /></linearGradient>
        <linearGradient id={`${id}-front`} x1="1" y1="0" x2="0" y2="1"><stop stopColor={front[0]} /><stop offset="1" stopColor={front[1]} /></linearGradient>
      </defs>
      <path d="M2 18 38 2l31 22-15 46L8 56Z" fill={`url(#${id}-back)`} />
      <path d="M22 4l46 8 2 40-40 18L2 38Z" fill={`url(#${id}-front)`} opacity=".92" />
      <rect x="16" y="16" width="40" height="40" fill="#000" />
      <text x="21" y="38" fill="#fff" fontFamily="var(--font-heading), sans-serif" fontSize="19" fontWeight="700">{code}</text>
      <rect x="21" y="44" width="14" height="3" fill="#fff" />
    </svg>
  );
}
