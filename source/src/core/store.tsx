import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { loadProgress, saveProgress, storageOk, type Progress } from './save';
import { narration } from './narration';

interface Store { p: Progress; up: (f: (p: Progress) => Progress) => void; ok: boolean; route: string; go: (r: string) => void; back: () => void }
const Ctx = createContext<Store>(null as any);
export const useStore = () => useContext(Ctx);
const read = () => { try { return decodeURIComponent(location.hash.slice(1)) || 'accueil'; } catch { return 'accueil'; } };

export function Provider({ children }: { children: ReactNode }) {
  const [p, setP] = useState<Progress>(loadProgress); const [ok, setOk] = useState(storageOk); const [route, setRoute] = useState(read); const stack = useRef<string[]>([]);
  const up = useCallback((f: (p: Progress) => Progress) => setP((x) => f(x)), []);
  useEffect(() => { setOk(saveProgress(p)); }, [p]);
  const go = useCallback((r: string) => { stack.current.push(read()); try { location.hash = r; } catch { /* */ } setRoute(r); }, []);
  const back = useCallback(() => { const r = stack.current.pop() ?? 'accueil'; try { location.hash = r; } catch { /* */ } setRoute(r); }, []);
  useEffect(() => { const h = () => setRoute(read()); addEventListener('hashchange', h); return () => removeEventListener('hashchange', h); }, []);
  useEffect(() => { narration.stop(); scrollTo(0, 0); }, [route]);
  const r = p.reglages;
  useEffect(() => {
    const e = document.documentElement; e.style.setProperty('--taille', r.taille + 'px'); e.classList.toggle('contraste', r.contraste); e.classList.toggle('calme', r.calme);
    if (r.theme === 'auto') delete e.dataset.t; else e.dataset.t = r.theme; narration.rate = r.vitesse; narration.voiceName = r.voix;
  }, [r]);
  const v = useMemo(() => ({ p, up, ok, route, go, back }), [p, ok, route]);
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}
