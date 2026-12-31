/* Caposbronzo: le lingue. Nel codice i testi sono in italiano e passano da T(). Il file di ogni lingua (lingue/xx.js)
   abbina a ogni testo italiano la traduzione. Un testo senza traduzione resta in italiano.
   T('Bonifico di {0} a {1}.', x, y) mette i valori al posto di {0} e {1}. Un valore può essere:
   {n: 'sorso', x: 3} per una quantità col singolare o plurale giusto, oppure ['testo', ...] per un testo da tradurre a sua volta. */
(function (G) {
const NOMI = { it: 'Italiano', en: 'English', fr: 'Français', es: 'Español', de: 'Deutsch', pt: 'Português', nl: 'Nederlands', ja: '日本語' };
const testi = { it: {} }; // le lingue già caricate
let attuale = 'it';
const quanti = (l, n, x) => { const t = testi[l]['#' + n], [uno, molti] = t || { sorso: ['sorso', 'sorsi'], sbronzo: ['sbronzo', 'sbronzi'], sfida: ['sfida', 'sfide'] }[n]; return x + (l === 'ja' ? '' : ' ') + (x === 1 || (l === 'fr' && x < 2) ? uno : molti) };
const valore = (l, v) => Array.isArray(v) ? TL(l, ...v) : v && typeof v === 'object' ? quanti(l, v.n, v.x) : v;
const TL = (l, k, ...v) => { l = testi[l] ? l : 'it'; const t = testi[l][k]; return (t === undefined ? k : t).replace(/\{(\d)\}/g, (_, i) => valore(l, v[i])) };
G.T = (k, ...v) => TL(attuale, k, ...v);
G.N = (n, x) => quanti(attuale, n, x);
G.Lingue = { NOMI, testi, TL, get attuale() { return attuale },
  // la lingua del telefono, se c'è, altrimenti inglese
  predefinita() { for (const x of (G.navigator && (navigator.languages || [navigator.language])) || []) { const l = String(x).slice(0, 2).toLowerCase(); if (NOMI[l]) return l } return 'en' },
  carica(l) { if (testi[l] || !NOMI[l]) return Promise.resolve(); return new Promise(k => { const s = document.createElement('script'); s.src = 'lingue/' + l + '.js?v=8'; s.onload = s.onerror = () => k(); document.head.append(s) }) },
  async usa(l) { await this.carica(l); if (testi[l]) { attuale = l; document.documentElement.lang = l } },
  decimali: x => attuale === 'en' || attuale === 'ja' ? x.toFixed(2) : x.toFixed(2).replace('.', ',') };
})(typeof window === 'undefined' ? globalThis : window);
