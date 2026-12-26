import { useEffect, useRef, type ReactNode } from 'react';

export const Check = ({ onClick, children = 'Vérifier' }: { onClick: () => void; children?: ReactNode }) => <button className="btn main check" onClick={onClick}>{children}</button>;

/** Réagit une seule fois à chaque nouveau niveau d'aide. */
export function useHint(hint: number, f: (h: number) => void) {
  const last = useRef(0);
  useEffect(() => { if (hint > last.current) { last.current = hint; f(hint); } if (hint < last.current) last.current = hint; });
}
export function Stepper({ label, value, set, min, max, step = 1, show }: { label: string; value: number; set: (n: number) => void; min: number; max: number; step?: number; show?: string }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <span className="lab">{label}</span>
      <button className="btn sq" aria-label={`${label} : moins`} disabled={value <= min} onClick={() => set(Math.max(min, value - step))}>−</button>
      <output>{show ?? value}</output>
      <button className="btn sq" aria-label={`${label} : plus`} disabled={value >= max} onClick={() => set(Math.min(max, value + step))}>+</button>
    </div>
  );
}
export interface Opt<T> { v: T; label: string; sub?: string; swatch?: ReactNode; off?: boolean }
export function Options<T extends string | number>({ label, value, set, opts, cols }: { label: string; value: T | null; set: (v: T) => void; opts: Opt<T>[]; cols?: number }) {
  return (
    <div className={"opts" + (cols && cols > 2 ? " dense" : "")} role="radiogroup" aria-label={label} style={cols ? { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` } : undefined}>
      {opts.map((o) => (
        <button key={String(o.v)} role="radio" aria-checked={value === o.v} className="opt" disabled={o.off} onClick={() => set(o.v)}>
          {o.swatch && <span className="sw" aria-hidden="true">{o.swatch}</span>}<span>{o.label}{o.sub && <small>{o.sub}</small>}</span>
        </button>
      ))}
    </div>
  );
}
/** Zone SVG activable au doigt, à la souris et au clavier. */
export const hit = (label: string, f: () => void, pressed?: boolean) => ({
  role: 'button', tabIndex: 0, 'aria-label': label, 'aria-pressed': pressed, className: 'hit', onClick: f,
  onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } },
});
export const calm = () => document.documentElement.classList.contains('calme') || matchMedia('(prefers-reduced-motion: reduce)').matches;
