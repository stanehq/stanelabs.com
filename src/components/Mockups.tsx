import type { ReactNode } from 'react';

/*
 * Illustrative "screenshots" of the work, drawn as a dark editor window, in the
 * way product pages show their tools. They are decorative (hidden from assistive
 * technology) and show invented placeholder data, never real systems.
 */

type Level = 'critical' | 'high' | 'medium' | 'low';

function Window({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mock" aria-hidden="true">
      <div className="mock-bar">
        <span className="mock-dots"><i /><i /><i /></span>
        <span className="mock-title">{title}</span>
      </div>
      <div className="mock-body">{children}</div>
    </div>
  );
}

const exposure: readonly (readonly [string, number, Level])[] = [
  ['backup.store', 93, 'critical'],
  ['mail.gateway', 82, 'high'],
  ['vpn.edge', 64, 'medium'],
  ['dev.laptop', 55, 'medium'],
  ['admin.panel', 38, 'low'],
  ['public.docs', 21, 'low'],
];

export function ExposureMockup({ title }: { title: string }) {
  return (
    <Window title={title}>
      <aside className="mock-rail"><i data-active /><i /><i /><i /></aside>
      <div className="mock-main">
        <div className="mock-tabs"><span data-active>exposure.map</span><span>access.rules</span><span>incidents.md</span></div>
        <div className="mock-table">
          {exposure.map(([asset, value, level]) => (
            <div key={asset} className="mock-row">
              <code>{asset}</code>
              <span className="mock-meter"><i data-level={level} style={{ width: `${value}%` }} /></span>
              <span className="mock-chip" data-level={level}>{level}</span>
            </div>
          ))}
        </div>
        <pre className="mock-console">{`$ scan --scope external
6 assets · 1 critical · 1 high
next: rotate exposed credentials`}</pre>
      </div>
    </Window>
  );
}

export function IdentityMockup({ title }: { title: string }) {
  const contexts = [{ name: 'personal', x: 120, y: 88 }, { name: 'work', x: 400, y: 88 }, { name: 'public', x: 260, y: 220 }];
  const links = [[0, 1], [0, 2], [1, 2]] as const;
  return (
    <Window title={title}>
      <aside className="mock-rail"><i /><i data-active /><i /><i /></aside>
      <div className="mock-main">
        <div className="mock-tabs"><span data-active>identities.graph</span><span>channels.yml</span></div>
        <svg className="mock-graph" viewBox="0 0 520 300" role="presentation">
          {links.map(([from, to]) => {
            const a = contexts[from], b = contexts[to];
            return (
              <g key={`${from}-${to}`}>
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="mock-link" />
                <rect x={(a.x + b.x) / 2 - 9} y={(a.y + b.y) / 2 - 9} width="18" height="18" rx="5" className="mock-lock" />
                <path d={`M${(a.x + b.x) / 2 - 3} ${(a.y + b.y) / 2 - 1}v-2a3 3 0 0 1 6 0v2m-7 0h8v6h-8z`} className="mock-lock-glyph" />
              </g>
            );
          })}
          {contexts.map(({ name, x, y }, index) => (
            <g key={name}>
              <circle cx={x} cy={y} r="58" className="mock-context" data-tone={index} />
              {[-26, -8, 12, 28].map((dx, dot) => <circle key={dx} cx={x + dx} cy={y + (dot % 2 ? 14 : -4)} r="4" className="mock-node" data-tone={index} />)}
              <text x={x} y={y + 46} textAnchor="middle" className="mock-label">{name}</text>
            </g>
          ))}
        </svg>
        <div className="mock-table">
          {[['accounts', 33], ['metadata', 18], ['channels', 26]].map(([label, value]) => (
            <div key={label} className="mock-row mock-row-compact">
              <code>{label}</code>
              <span className="mock-meter"><i data-level="low" style={{ width: `${value}%` }} /></span>
              <span className="mock-chip" data-level="low">separated</span>
            </div>
          ))}
        </div>
      </div>
    </Window>
  );
}

const dataRows = [
  ['contracts', 'owner', '2 years'],
  ['backups', 'ops', '90 days'],
  ['logs', 'team', '30 days'],
  ['credentials', 'vault', 'never stored'],
  ['exports', 'none', 'deleted'],
] as const;

export function DataMockup({ title }: { title: string }) {
  return (
    <Window title={title}>
      <aside className="mock-rail"><i /><i /><i data-active /><i /></aside>
      <div className="mock-main">
        <div className="mock-tabs"><span data-active>classification.csv</span><span>retention.yml</span></div>
        <div className="mock-table mock-table-data">
          <div className="mock-row mock-row-head"><span>data</span><span>access</span><span>retention</span><span /></div>
          {dataRows.map(([name, access, retention]) => (
            <div key={name} className="mock-row">
              <code>{name}</code>
              <span className="mock-chip" data-level={access === 'none' ? 'critical' : 'medium'}>{access}</span>
              <span className="mock-muted">{retention}</span>
              <svg viewBox="0 0 24 24" width="14" height="14" className="mock-lock-icon" role="presentation">
                <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
            </div>
          ))}
        </div>
        <pre className="mock-console">{`$ encrypt --at-rest --all
5 classes · 4 encrypted · 1 deleted`}</pre>
      </div>
    </Window>
  );
}

const plan = [
  [true, 'Rotate exposed credentials', 'P1'],
  [true, 'Enforce MFA on admin accounts', 'P1'],
  [false, 'Separate work and personal identities', 'P2'],
  [false, 'Encrypt backups at rest', 'P2'],
  [false, 'Review retention rules', 'P3'],
] as const;

export function PlanMockup({ title }: { title: string }) {
  return (
    <Window title={title}>
      <aside className="mock-rail"><i /><i /><i /><i data-active /></aside>
      <div className="mock-main">
        <div className="mock-tabs"><span data-active>action-plan.md</span></div>
        <div className="mock-plan-head">
          <svg viewBox="0 0 36 36" width="44" height="44" role="presentation">
            <circle cx="18" cy="18" r="15" className="mock-ring" />
            <circle cx="18" cy="18" r="15" className="mock-ring-value" strokeDasharray="38 94" transform="rotate(-90 18 18)" />
          </svg>
          <div><strong>2 / 5</strong><span className="mock-muted"> done</span></div>
        </div>
        <ul className="mock-tasks">
          {plan.map(([done, task, priority]) => (
            <li key={task} data-done={done || undefined}>
              <span className="mock-check" />
              <span>{task}</span>
              <span className="mock-chip" data-level={priority === 'P1' ? 'critical' : priority === 'P2' ? 'high' : 'low'}>{priority}</span>
            </li>
          ))}
        </ul>
      </div>
    </Window>
  );
}
