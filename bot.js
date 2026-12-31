/* Bot per la modalità di prova: danno una mossa plausibile, o niente. */
(function (G) {
const M = G.Motore, V = M.V;
// sete: sorsi oltre i quali non vuole più bere. att: quanto partecipa. off: quanto offre da bere agli altri.
const TIPI = { festaiolo: [30, .7, .35], socievole: [18, .5, .25], competitivo: [16, .8, .25], tranquillo: [8, .4, .08], distratto: [16, .2, .08] };
G.Bot = function (s, id, tipo) { // restituisce un'azione
  const p = s.g[id], r = s.r, [sete, att, off] = TIPI[tipo] || TIPI.socievole, x = Math.random(), caso = a => a[Math.floor(Math.random() * a.length)];
  if (!p || !p.dentro) return null;
  if (s.sir) return s.sir.chi.includes(id) && !(s.sir.ok || {})[id] && x < .45 ? { t: 'bevuto', id } : null;
  const o = s.off.find(o => o.a === id); if (o) { const costo = M.rifiuto(s, p, o); return { t: 'rispondi', id, k: o.k, x: o.premio || p.s + o.n <= sete ? true : costo ? x > .35 : x < .25 } }
  const c = r && M.mazzo(s)[r.c], gioca = M.inSfida(s, id), altri = () => caso(M.dentro(s).filter(g => g.id !== id)).id;
  if (r && r.fase === 'asta' && r.offerte[id] === undefined) return { t: 'offri', id, x: x < att ? Math.min(p.c, 1 + Math.floor(Math.random() * 7)) : 0 };
  if (r && r.fase === 'voto' && !gioca && !r.voti[id]) return { t: 'vota', id, sq: Math.floor(Math.random() * r.sq.length), x: 1 + Math.floor(Math.random() * 3) };
  if (r && r.fase === 'pronti') {
    if (gioca && M.conPosta(s, r, p) && r.vuole[id] === undefined) return { t: 'vuole', id, x: Math.random() < Math.max(.05, Math.min(.95, 1.1 - p.s / sete)) };
    if (c.bets.length && r.pres !== id && (!gioca || M.tuttiGiocano(c) && c.bets.includes('chi')) && !r.punt.some(b => b.id === id) && p.c > 0 && x < att * .6) return { t: 'punta', id, sq: gioca ? M.squadraDi(r, id) : Math.floor(Math.random() * r.p.length), x: Math.min(p.c, 1 + Math.floor(Math.random() * 8)) };
    if (gioca && r.ass[id] === undefined && p.c > 8 && x < .12) return { t: 'assicura', id };
    if (gioca && r.vuole[id] && r.rad[id] === undefined && p.c > 6 && M.conPosta(s, r, p) && x > .9) return { t: 'raddoppia', id };
  }
  if (r && r.fase === 'gioco') {
    if (c.sp === 'peppa' && gioca) { const z = r.sc.find(y => y.a === id); if (z) return { t: 'accetta', id, k: z.k, x: r.carte[id] === 'Peppa' || x < .4 };
      if (!r.sc.some(y => y.da === id) && x < (r.carte[id] === 'Peppa' ? .3 : .06)) return { t: 'scambio', id, a: caso(r.sq.flat().filter(i => i !== id)) } }
    if (c.sp === 'parole' && r.pres === id) { if (!r.fineT) return x < .3 ? { t: 'tempo', id } : null; if (x < .25) { const l = c.parole[r.tur].map((_, i) => i).filter(i => !r.ok[r.tur].includes(i)); return { t: 'parola', id, x: caso(l) } } return null }
  }
  const y = Math.random();
  if (p.s < sete && p.pausa <= s.n && p.c >= V.sorso + 2 && y < .1 * (1 - p.s / sete)) return { t: 'bevi', id };
  if (p.c > 8 && y > 1 - off * .12) return { t: 'faiBere', id, a: altri() };
  if (p.c > 14 && y > .5 && y < .508) return { t: 'bonifico', id, a: altri(), x: 1 + Math.floor(Math.random() * 5) };
  if (p.c > 40 && y > .4 && y < .41 && !s.scelta) return { t: 'scegli', id, c: caso(M.adatte(s)).id };
  return null;
};
G.Bot.TIPI = Object.keys(TIPI);
})(typeof window === 'undefined' ? globalThis : window);
