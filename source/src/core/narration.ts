/** NarrationEngine : lecture à voix haute. La synthèse du navigateur est prioritaire ; l'hébergeur peut fournir un relais. */
export type NState = 'arret' | 'lecture' | 'pause';
type L = () => void;
/** Découpe en phrases courtes : certains navigateurs interrompent les longs énoncés. */
export function chunks(text: string, max = 180): string[] {
  const out: string[] = [];
  for (const s of text.replace(/\s+/g, ' ').trim().match(/[^.!?…]+[.!?…]*[»”]?\s*/g) ?? []) {
    let p = s.trim();
    while (p.length > max) { const cut = Math.max(p.lastIndexOf(',', max), p.lastIndexOf(' ', max)); const k = cut > 40 ? cut + 1 : max; out.push(p.slice(0, k).trim()); p = p.slice(k).trim(); }
    if (p) out.push(p);
  }
  return out;
}
/** Voix françaises : celles de France d'abord, les voix fantaisie d'Apple en dernier. */
const FANTAISIE = /^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|mamie|papi)/i;
export function sortVoices<V extends { lang: string; name: string }>(vs: V[]): V[] {
  const rang = (v: V) => (FANTAISIE.test(v.name) ? 2 : 0) + (/^fr[-_]FR/i.test(v.lang) ? 0 : 1);
  return vs.filter((v) => /^fr/i.test(v.lang)).sort((a, b) => rang(a) - rang(b));
}
class Narration {
  state: NState = 'arret'; text = ''; error = ''; rate = 0.9; voiceName = '';
  private subs = new Set<L>(); private run = 0; private relay: any = null; private relayAsked = false; private viaRelay = false;
  constructor() { try { speechSynthesis.addEventListener?.('voiceschanged', () => this.emit()); speechSynthesis.getVoices(); } catch { /* absent */ } }
  subscribe = (f: L) => { this.subs.add(f); return () => { this.subs.delete(f); }; };
  private emit() { this.subs.forEach((f) => f()); }
  private set(s: NState) { this.state = s; this.emit(); }
  voices(): SpeechSynthesisVoice[] { try { return sortVoices(speechSynthesis.getVoices()); } catch { return []; } }
  supported() { return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window; }
  private async getRelay() {
    if (this.relayAsked) return this.relay;
    this.relayAsked = true;
    try { const c = (window as any).claude; if (c?.use) this.relay = await Promise.race([c.use('tts'), new Promise((r) => setTimeout(() => r(null), 8000))]); } catch { this.relay = null; }
    return this.relay;
  }
  async speak(text: string) {
    this.stop(); const id = ++this.run; this.text = text; this.error = ''; this.set('lecture');
    if (this.supported() && this.voices().length) return this.speakBrowser(text, id, true);
    const r = await this.getRelay(); if (id !== this.run) return;
    if (r) return this.speakRelay(r, text, id);
    if (this.supported()) return this.speakBrowser(text, id, false);
    this.fail(id);
  }
  private fail(id: number) {
    if (id !== this.run) return;
    this.error = 'La lecture à voix haute n’est pas disponible sur cet appareil. Tous les textes restent affichés et le jeu fonctionne entièrement sans elle.'; this.set('arret');
  }
  private speakBrowser(text: string, id: number, known: boolean) {
    this.viaRelay = false;
    const list = chunks(text); const v = this.voices().find((x) => x.name === this.voiceName) ?? this.voices()[0]; let started = false; let i = 0;
    const next = () => {
      if (id !== this.run) return;
      if (i >= list.length) { this.set('arret'); return; }
      const u = new SpeechSynthesisUtterance(list[i++]); u.lang = v?.lang ?? 'fr-FR'; if (v) u.voice = v; u.rate = this.rate;
      u.onstart = () => { started = true; }; u.onend = next;
      u.onerror = (e) => { if (e.error !== 'canceled' && e.error !== 'interrupted') this.fail(id); };
      speechSynthesis.speak(u);
    };
    try { next(); } catch { this.fail(id); }
    setTimeout(async () => {
      if (id !== this.run || started) return;
      try { speechSynthesis.cancel(); } catch { /* */ }
      const r = await this.getRelay(); if (id !== this.run) return;
      r ? this.speakRelay(r, text, id) : this.fail(id);
    }, known ? 5000 : 3000);
  }
  private async speakRelay(r: any, text: string, id: number) {
    this.viaRelay = true;
    try {
      const parts: string[] = []; for (const c of chunks(text, 400)) { if (parts.length && (parts[parts.length - 1] + c).length < 1500) parts[parts.length - 1] += ' ' + c; else parts.push(c); }
      await r.speak(parts.map((t) => ({ text: t })), { language: 'fr', rate: Math.max(0.7, this.rate) }); if (id === this.run) this.set('arret');
    } catch (e: any) { if (id !== this.run) return; if (e?.code === 'viewer_stopped') this.set('arret'); else this.fail(id); }
  }
  pause() { if (this.state !== 'lecture') return; try { this.viaRelay ? this.relay.pause() : speechSynthesis.pause(); } catch { /* */ } this.set('pause'); }
  resume() { if (this.state !== 'pause') return; try { this.viaRelay ? this.relay.resume() : speechSynthesis.resume(); } catch { /* */ } this.set('lecture'); }
  stop() { this.run++; try { this.relay?.stop(); } catch { /* */ } try { speechSynthesis.cancel(); } catch { /* */ } if (this.state !== 'arret') this.set('arret'); }
  repeat() { if (this.text) this.speak(this.text); }
}
export const narration = new Narration();
