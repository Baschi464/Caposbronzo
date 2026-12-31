/* Caposbronzo: motore delle regole.
   riduci(stato, azione, adesso) restituisce un nuovo stato, oppure lancia un errore con un testo da mostrare.
   Non tocca la pagina né la rete: ogni telefono lo esegue dentro una transazione. */
(function (G) {
const V = { inizio: 20, partecipa: 2, vinciMin: 7, vinciMax: 13, voto: 1, sorso: 4, rifiuto: 3, scelta: 15, taxi: 40, raddoppio: 5, assSorsi: 4, assDoppi: 8,
  posta: 3, puntataMax: 10, K: 10, cassa: 25, quotaCassa: .2, spinta: .4, tempoAsta: 25000, tempoVoto: 40000, tempoParole: 120000, minimo: 4, pausa: 3,
  ora: 3600000, sirena: 20000, tolleranza: 1500, multa: 10 };
const cent = x => Math.round(x * 100) / 100;
const FORMATI = { '1v1': '1 contro 1', '2v2': '2 contro 2', '3v3': '3 contro 3', '4v4': '4 contro 4', '3': 'Tutti contro tutti, in 3', '4': 'Tutti contro tutti, in 4', '5': 'Tutti contro tutti, in 5', '6': 'Tutti contro tutti, in 6', meta: 'Metà contro metà', mf: 'Maschi contro femmine' };
/* Le sfide originali. Il loro numero è la posizione in questo elenco e i mazzi salvati lo usano: aggiungi le nuove in fondo, non spostarle.
   t: 'S' decide il pubblico col bicchierometro, 'O' il risultato è evidente e si scommette.
   asta: tutti i posti si vendono. pres: serve un presentatore. bevi: 1 si beve già giocando, 2 chi perde beve; in entrambi i casi niente sorsi in palio.
   bet: su cosa si scommette. 'chi' vince, 'conta' un numero da raggiungere, 'linee' frasi scritte a mano, 'no' niente.
   Chi vuole più tipi insieme usa bets, per esempio ['chi', 'conta'], con conte (numeri) e detti (frasi) al posto di linee.
   sp: sfida con una parte speciale nell'app. una: ha parole segrete, quindi esce una volta sola.
   voce: il titolo si dice ad alta voce, quindi è uguale su tutti i telefoni. */
const D = '1v1';
const MAZZO = [
  { f: D, t: 'O', bet: 'conta', unita: 'domande', soglia: 5, linee: [[5, 2], [8, 3]], stima: 1, bevi: 1, nome: 'Chi è più', testo: 'I due si mettono di schiena con un bicchiere in mano e il pubblico fa domande, tipo "chi è più alto?". Chi pensa di essere lui beve un sorso. Se nessuno beve si resta lì finché uno dei due cede.\nQuando bevono insieme la sfida è finita. Se a quel punto hanno superato almeno 5 domande vincono tutti e due, altrimenti perdono tutti e due.' },
  { f: D, t: 'S', nome: 'Aura battle', testo: 'Vi mettete uno davanti all\'altro e fate vedere chi ha più aura. Contano pose, sguardi e camminate.' },
  { f: D, t: 'S', nome: 'La miglior scusa per paccare sesso', testo: 'State per finire a letto con qualcuno e volete tirarvi indietro. Avete una scusa a testa, vince la migliore.' },
  { f: D, t: 'S', nome: 'Roast battle', testo: 'Avete due minuti a testa per insultare l\'altro come si deve. Quando non è il vostro turno state zitti e incassate.' },
  { f: D, t: 'S', nome: 'Chi fischietta meglio', testo: 'Fischiettate una canzone ciascuno. Vince chi ci mette più espressività artistica, anche se stona.' },
  { f: D, t: 'O', voce: 1, nome: 'Trentatré tigri contro trentatré tigri', testo: 'Lo dite uno alla volta, sempre più veloce. Perde il primo che sbaglia o si inceppa.' },
  { f: D, t: 'S', asta: 1, nome: 'Chi rutta più forte', testo: 'Un rutto a testa e vince il più forte.' },
  { f: D, t: 'S', nome: 'Ministro dell\'alcol e delle droghe', testo: 'Siete candidati a ministro dell\'alcol e delle droghe. Fate un comizio a testa per convincere il popolo, che poi vi vota col bicchierometro.' },
  { f: '2v2', t: 'S', nome: 'Il wingman', testo: 'Siete in un bar tranquillo e la vostra crush sta bevendo un caffè con un amico o un\'amica dello stesso sesso. In ogni coppia uno ci prova e l\'altro gli fa da wingman. Vince la strategia di approccio migliore.\nIl Boss sceglie dal pubblico chi fa la crush e chi l\'amico. Va una coppia alla volta.' },
  { f: '2v2', t: 'S', nome: 'Dance battle', testo: 'Balla una coppia, poi l\'altra le risponde.' },
  { f: '2v2', t: 'S', asta: 1, nome: 'Sing battle', testo: 'Ogni coppia canta la canzone che vuole.' },
  { f: '2v2', t: 'S', asta: 1, nome: 'La lap dance più sexy', testo: 'In ogni coppia uno balla e l\'altro sta seduto. Vince la lap dance più sexy.\nSe non te la senti dillo al Boss, che ti fa sostituire.' },
  { f: '2v2', t: 'S', asta: 1, nome: 'Mima la cosa più porno', testo: 'Ogni coppia mima la cosa più porno che le viene in mente, da vestiti.\nSe non te la senti dillo al Boss, che ti fa sostituire.' },
  { f: '3v3', t: 'O', nome: 'Uno solo tocca terra', testo: 'Vince la prima squadra in cui un solo giocatore tocca terra e gli altri due gli stanno addosso. Non potete usare sedie, tavoli o altri oggetti, e fatevi spazio prima di cominciare.' },
  { f: '3v3', t: 'S', nome: 'Improvvisazione al bar', temi: ['Siete in un bar. Uno è il cantante ma è timidissimo, e gli altri due devono gasarlo.', 'Siete in un bar con una spogliarellista e un poliziotto in borghese.'], testo: 'Ogni squadra improvvisa una scena sul suo tema. Vince chi fa più ridere.' },
  { f: '3v3', t: 'O', pres: 1, sp: 'parole', una: 1, nome: 'Reazione a catena', parole: [['gassoso', 'bowling', 'probabilità', 'fucile', 'uvetta'], ['scorreggia', 'verme', 'tette', 'boia', 'verginità']] },
  { f: '3v3', t: 'O', pres: 1, sp: 'parole', una: 1, nome: 'Reazione a catena, parte 2', parole: [['pubertà', 'ansia', 'guinzaglio', 'Nvidia', 'porro'], ['calzone', 'talpa', 'drone', 'topolino', 'amante']] },
  { f: '4', t: 'O', sp: 'peppa', bevi: 2, nome: 'La Peppa', testo: 'Ognuno dei quattro riceve una carta sul telefono, e una è la Peppa. Potete proporvi scambi, ma chi accetta non sa cosa sta prendendo.\nQuando il Boss scopre le carte, chi ha la Peppa beve e gli altri tre vincono.' },
  { f: '4', t: 'O', bevi: 2, nome: 'Equilibrio', testo: 'Tutti su un piede solo. Chi mette giù l\'altro è fuori.\nVince l\'ultimo rimasto, gli altri tre bevono.' },
  { f: '4', t: 'S', asta: 1, pres: 1, nome: 'Rap battle', testo: 'Fate una strofa a testa. Il presentatore vi chiama uno per volta e scalda il pubblico.' },
  { f: 'meta', t: 'O', sp: 'mimo', una: 1, nome: 'Il capitano mima', parole: [['Berlusconi', 'velina'], ['Donald Trump', 'Epstein']], testo: 'Il capitano mima due parole alla sua squadra senza parlare. Si gioca in contemporanea e vince la squadra che le indovina prima tutte e due.\nSul telefono vedete le parole degli avversari, così controllate che non barino.' },
  { f: 'meta', t: 'O', pres: 1, sp: 'indovinello', nome: 'L\'indovinello', testo: 'Il presentatore legge un indovinello a tutti e vince la prima squadra che lo risolve.', dom: 'Vola ma non ha ali. Colpisce ma non ha pugni. Parte ma non arriva da nessuna parte. O lo ami o lo odi.', ris: 'il fumo' },
  { f: 'mf', t: 'O', nome: 'Beer pong', testo: 'Una squadra per lato del tavolo, un tiro a testa a turno. Vince chi fa fuori prima tutti i bicchieri degli altri.' }
];
MAZZO.forEach(c => { if (c.sp === 'parole') c.testo = 'In ogni squadra uno indovina e gli altri due gli fanno la domanda, una parola a testa per volta. Quando ha capito dice "stop" e dà la risposta.\nAvete due minuti e 5 parole. Il presentatore fa partire il tempo e segna quelle giuste. Se finite pari vince la squadra più veloce.' });
// aggiunge a una carta ciò che si ricava dalle altre voci: squadre (n), giocatori (k), presenti minimi
const squadreDi = f => /^\d$/.test(f) ? +f : 2, unoPerUno = c => c.f === '1v1' || /^\d$/.test(c.f), tuttiGiocano = c => c.f === 'meta' || c.f === 'mf';
function completa(c, id) { const n = squadreDi(c.f), k = { '1v1': 2, '2v2': 4, '3v3': 6, '4v4': 8, meta: 6, mf: 4 }[c.f] || n;
  // bets: tutti i tipi di scommessa, sempre in quest'ordine. aSoglia: vince il conteggio, non lo decide il Boss
  const bet = c.t === 'S' ? 'no' : c.bet || 'chi', bets = c.bets || (bet === 'no' ? [] : [bet]), conte = c.conte || (bet === 'conta' ? c.linee : []), detti = c.detti || (bet === 'linee' ? c.linee : []);
  return { bet, ...c, bets, conte, detti, aSoglia: bets.includes('conta') && !bets.includes('chi'), id, n, k, min: k + (c.t === 'S' ? 2 : c.pres ? 1 : 0), una: c.sp === 'parole' || c.sp === 'mimo' } }
MAZZO.forEach((c, i) => MAZZO[i] = { ...completa(c, i), orig: 1 }); // orig: i testi si traducono
/* Controlla una carta che arriva da fuori (editor, mazzo scaricato) e tiene solo le voci che conosce.
   Un numero indica una sfida originale. Restituisce null se la carta non si può usare. */
function pulisci(x) {
  if (Number.isInteger(x)) return MAZZO[x] ? x : null;
  if (!x || typeof x !== 'object' || !FORMATI[x.f]) return null;
  const tx = (v, n) => String(v === undefined || v === null ? '' : v).trim().slice(0, n), num = (v, a, b, d) => { v = Number(v); return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d }, quota = v => cent(num(v, 1.1, 20, 2)), lista = v => Array.isArray(v) ? v : [];
  const c = { f: x.f, t: x.t === 'S' && !tuttiGiocano(x) ? 'S' : 'O', nome: tx(x.nome, 50), testo: tx(x.testo, 600) }; if (!c.nome) return null;
  if (x.pres) { c.pres = 1; if (tx(x.nota, 400)) c.nota = tx(x.nota, 400) } if (x.asta && !tuttiGiocano(x)) c.asta = 1; if (x.bevi) c.bevi = x.bevi === 2 ? 2 : 1;
  const coppia = (v, f) => { v = lista(v).slice(0, 2).map(f); return v.length === 2 ? v : null }, parole = () => coppia(x.parole, l => lista(l).map(w => tx(w, 30)).filter(Boolean).slice(0, 10));
  if (x.sp === 'peppa' && c.f === '4' && c.t === 'O') c.sp = 'peppa';
  if ((x.sp === 'parole' && c.f === '3v3' && c.pres || x.sp === 'mimo' && c.f === 'meta') && c.t === 'O') { const p = parole(); if (p && p.every(l => l.length)) { c.sp = x.sp; c.parole = p } }
  if (x.sp === 'indovinello' && c.pres) { c.sp = 'indovinello'; c.dom = tx(x.dom, 400); c.ris = tx(x.ris, 100) }
  if (x.temi && squadreDi(c.f) === 2 && !unoPerUno(c)) { const m = coppia(x.temi, v => tx(v, 200)); if (m && m.some(Boolean)) c.temi = m }
  if (c.t === 'O' && !c.sp) {
    const piu = Array.isArray(x.bets), v = piu ? x.bets : x.bet === 'no' ? [] : [x.bet || 'chi'], numeri = piu ? x.conte : x.linee, frasi = lista(piu ? x.detti : x.linee).slice(0, 4).filter(l => Array.isArray(l) && tx(l[0], 60)).map(l => [tx(l[0], 60), quota(l[1])]);
    const bets = ['chi', 'conta', 'linee'].filter(k => v.includes(k) && (k !== 'linee' || frasi.length)); let conte = [];
    if (bets.includes('conta')) { c.unita = tx(x.unita, 20) || 'punti'; c.soglia = Math.round(num(x.soglia, 1, 999, 5)); if (x.stima) c.stima = 1; conte = lista(numeri).slice(0, 4).filter(Array.isArray).map(l => [Math.round(num(l[0], 1, 999, 1)), quota(l[1])]); if (!conte.length) conte = [[c.soglia, 2]] }
    // un tipo solo si scrive nella forma semplice
    if (!bets.length) c.bet = 'no'; else if (bets.length > 1) { c.bets = bets; if (conte.length) c.conte = conte; if (bets.includes('linee')) c.detti = frasi } else if (bets[0] !== 'chi') { c.bet = bets[0]; c.linee = bets[0] === 'conta' ? conte : frasi }
  }
  if (c.t === 'O' && (c.bets ? c.bets.includes('chi') : !c.bet) && c.sp !== 'peppa' && Array.isArray(x.q)) c.q = Array.from({ length: squadreDi(c.f) }, (_, i) => quota(x.q[i]));
  return c;
}
// il mazzo della stanza: quello originale, oppure la copia portata da chi l'ha creata
const pronti = new WeakMap();
function mazzo(s) { if (!s.mazzo) return MAZZO; if (!pronti.has(s.mazzo)) pronti.set(s.mazzo, s.mazzo.map((x, i) => completa(Number.isInteger(x) ? MAZZO[x] : x, i))); return pronti.get(s.mazzo) }
const LIVELLI = [
  { da: 0, nome: 'Asciutto', msg: 'Sei un po\' ridicolo.' }, { da: 5, nome: 'Allegro', msg: 'Brillo check.' },
  { da: 10, nome: 'Brillo', msg: 'Le tue offerte all\'asta iniziano a preoccuparci.' }, { da: 15, nome: 'Basta così', msg: 'Bevuta sospesa, per un po\' vai di acqua.' }];
const livello = s => LIVELLI.reduce((a, l, i) => s >= l.da ? i : a, 0);
const stop = (m, ...v) => { const e = new Error(m); e.gioco = true; e.v = v; throw e };
const caso = a => a[Math.floor(Math.random() * a.length)];
const mescola = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const pesato = (a, w) => { let x = Math.random() * w.reduce((p, q) => p + q, 0); for (let i = 0; i < a.length; i++) if ((x -= w[i]) < 0) return a[i]; return a[a.length - 1] };
const dentro = s => Object.values(s.g).filter(p => p.dentro);
const inSfida = (s, id) => !!s.r && (s.r.sq || []).some(t => t.includes(id));
const impegnato = (s, id) => inSfida(s, id) || (!!s.r && s.r.pres === id);
const squadraDi = (r, id) => r.sq.findIndex(t => t.includes(id));
// ciò su cui si può puntare, in ordine: [tipo, numero dentro il tipo]
const opzioni = (c, r) => [].concat(...c.bets.map(k => (k === 'chi' ? r.sq : k === 'conta' ? c.conte : c.detti).map((_, i) => [k, i])));
// quote: ogni linea parte dalla sua quota base e scende con le puntate, mentre le altre dello stesso tipo (gr) salgono
const quote = r => r.p.map((x, i) => { const g = r.p.filter((_, j) => !r.gr || r.gr[j] === r.gr[i]), n = Math.max(2, g.length), P = g.reduce((a, y) => a + y, 0); return Math.max(1.05, r.base[i] / n * (P + n * V.K) / (x + V.K)) });
const sbr = x => ({ n: 'sbronzo', x });
const aperto = s => !!s.r && ['asta', 'pronti', 'gioco', 'voto'].includes(s.r.fase);
const conPosta = (s, r, p) => !!r.sorsi && !esente(s, p);
const assicura = (s, r, p) => { const d = r.vince - r.partecipa; return { prezzo: Math.max(1, Math.ceil(d * .3)) + (conPosta(s, r, p) ? (r.rad[p.id] ? V.assDoppi : V.assSorsi) : 0), rimborso: Math.max(1, Math.floor(d * .7)) } };
const raddoppio = (r, p) => V.raddoppio + (r.ass[p.id] !== undefined ? V.assDoppi - V.assSorsi : 0);
// sorsi: chi vince ottiene ciò che ha scelto, chi perde il contrario. L'assicurazione salva la scelta, ma chi voleva bere ne perde uno.
const sorsi = (r, id, vinto) => { const n = V.posta * (r.rad[id] !== undefined ? 2 : 1), v = !!r.vuole[id], a = r.ass[id] !== undefined; return vinto ? (v ? n : 0) : a ? (v ? n - 1 : 0) : v ? 0 : n };
const adatte = s => { const n = dentro(s).length, m = dentro(s).filter(p => p.sesso === 'm').length, f = dentro(s).filter(p => p.sesso === 'f').length;
  return mazzo(s).filter(c => n >= c.min && !(c.una && s.usate.includes(c.id)) && (c.f !== 'mf' || (s.mf && m >= 2 && f >= 2))) };

// una stanza dura 24 ore da quando è stata creata, in ogni caso
const VITA = 864e5, scaduta = (s, ora) => !!s.nata && ora - s.nata >= VITA;

function riduci(s0, z, ora) {
  if (z.t === 'crea') {
    if (s0 && !s0.finita && !scaduta(s0, ora) && (s0.nata || s0.ts) > ora - VITA && Object.keys(s0.g).length) stop('Questo codice è già preso, riprova.');
    const s = { v: 2, codice: z.codice, boss: z.id, mf: !!z.mf, g: {}, n: 0, r: null, cassa: 0, off: [], ev: [], k: 1, usate: [], ts: ora, nata: ora };
    if (z.mazzo) { const l = (Array.isArray(z.mazzo.carte) ? z.mazzo.carte : []).map(pulisci).filter(x => x !== null).slice(0, 60); if (!l.length) stop('Il mazzo è vuoto.');
      if (JSON.stringify(l).length > 24000) stop('Il mazzo è troppo pesante, togli qualche sfida.'); s.mazzo = l; s.mn = String(z.mazzo.nome || '').slice(0, 30) }
    s.lin = String(z.lin || 'it').slice(0, 2); // lingua delle parole da indovinare, uguale per tutti
    entra(s, z); return s;
  }
  if (!s0) stop('Questa stanza non esiste.');
  if (scaduta(s0, ora)) stop('Questa stanza è scaduta, durano 24 ore.');
  if (s0.finita) stop('La partita è finita.');
  const s = JSON.parse(JSON.stringify(s0)); s.ts = ora;
  const p = s.g[z.id], r = s.r, q = s.g[z.a], c = r && mazzo(s)[r.c];
  const sonoBoss = () => { if (s.boss !== z.id) stop('Solo il Boss può farlo.') };
  const attivo = () => { if (!p || !p.dentro) stop('Non sei in partita.') };
  const conduce = () => { if (s.boss !== z.id && r.pres !== z.id) stop('Lo fa il presentatore.') };
  const fase = (...f) => { if (!r || !f.includes(r.fase)) stop('Adesso non si può.') };
  const intero = x => { if (!Number.isInteger(x) || x < 1) stop('Questa cifra non va bene.'); return x };
  // spese e premi passano dalla cassa nascosta
  const spendi = (g, x) => { if (g.c < x) stop('Non hai abbastanza sbronzi.'); g.c -= x; s.cassa += x };
  const incassa = (g, x) => { g.c += x; s.cassa = Math.max(0, s.cassa - x) };
  const avvisa = (a, testo, tipo, ...v) => { s.ev.push({ k: s.k++, a, testo, tipo: tipo || 'info', v }); s.ev = s.ev.slice(-60) };
  const beve = (g, n) => { const l = livello(g.s); g.s += n; const m = livello(g.s);
    if (m > l) avvisa(g.id, LIVELLI[m].msg, 'livello');
    if (g.s >= 15 && Math.floor((g.s - 5) / 10) > Math.floor((g.s - n - 5) / 10)) { g.pausa = s.n + V.pausa; if (m === l) avvisa(g.id, LIVELLI[3].msg, 'livello') } };

  switch (z.t) {
    case 'entra': entra(s, z); break;
    case 'mf': sonoBoss(); s.mf = !!z.x; break;
    case 'sesso': attivo(); if (z.x !== 'm' && z.x !== 'f') stop('Scegli maschio o femmina.'); p.sesso = z.x; break;
    case 'limite': attivo(); if (z.x !== null) intero(z.x); p.limite = z.x || 0; break;

    case 'prossima': {
      sonoBoss(); if (aperto(s)) stop('Prima finite la sfida in corso.');
      if (dentro(s).length < V.minimo) stop('Servono almeno {0} giocatori.', V.minimo);
      const c0 = r && mazzo(s)[r.c]; let ok = adatte(s), c = s.scelta && ok.find(x => x.id === s.scelta.c);
      if (!c) { if (!ok.length) stop('Nel mazzo non ci sono altre sfide adatte a quanti siete.');
        let nuove = ok.filter(x => !s.usate.includes(x.id));
        if (!nuove.length) { const ult = r ? r.c : -1; s.usate = s.usate.filter(i => mazzo(s)[i].una || i === ult); nuove = ok.filter(x => !s.usate.includes(x.id)); if (!nuove.length) nuove = ok }
        const diverse = r ? nuove.filter(x => x.f !== c0.f) : nuove; c = caso(diverse.length ? diverse : nuove) }
      if (!s.usate.includes(c.id)) s.usate.push(c.id);
      const chi = s.scelta && s.scelta.c === c.id ? s.scelta.id : ''; if (s.scelta && !chi) { const g = s.g[s.scelta.id]; if (g) { incassa(g, V.scelta); avvisa(g.id, 'La sfida che avevi scelto non si può fare, quindi ti ridiamo gli sbronzi.') } }
      delete s.scelta; s.n++; dentro(s).forEach(g => g.h = (g.h || []).concat([[g.c, g.net]]).slice(-60)); if (!s.inizio) { s.inizio = ora; s.ore = 0 }
      const n = { fase: 'pronti', c: c.id, chi, sq: [], pres: '', p: [], base: [], punt: [], voti: {}, offerte: {}, pagati: {}, ass: {}, rad: {}, vuole: {}, sorsi: !c.bevi };
      const ids = dentro(s).map(g => g.id); s.r = n;
      if (c.asta) { n.fase = 'asta'; n.vendita = c.k; n.fine = ora + V.tempoAsta }
      else if (c.f === 'mf') { n.sq = ['m', 'f'].map(x => ids.filter(i => s.g[i].sesso === x)); prepara(s, n, c) }
      else { if (c.pres) n.pres = chiama(s, ids, 1)[0]; const lib = ids.filter(i => i !== n.pres);
        dividi(n, c, c.f === 'meta' ? mescola(lib).slice(0, 2 * (lib.length >> 1)) : chiama(s, lib, c.k)); prepara(s, n, c) }
      break;
    }
    case 'offri': {
      attivo(); if (!r || r.fase !== 'asta') stop('L\'asta è chiusa.');
      if (z.x !== 0) intero(z.x); if (z.x > p.c) stop('Non hai abbastanza sbronzi.');
      r.offerte[z.id] = z.x; if (dentro(s).every(g => r.offerte[g.id] !== undefined)) chiudiAsta(); break;
    }
    case 'fineAsta': if (!r || r.fase !== 'asta' || (ora < r.fine && s.boss !== z.id)) return s0; chiudiAsta(); break;

    // il Boss cambia chi gioca, prima del via
    case 'cambia': {
      sonoBoss(); fase('pronti'); const a = z.a, b = z.b; if (!s.g[a] || !s.g[b] || !s.g[a].dentro || !s.g[b].dentro || a === b || !impegnato(s, a)) stop('Scegli due giocatori.');
      const posto = i => { if (r.pres === i) return [-1]; const t = squadraDi(r, i); return t < 0 ? null : [t, r.sq[t].indexOf(i)] }, metti = (w, i) => { if (!w) return; if (w[0] < 0) r.pres = i; else r.sq[w[0]][w[1]] = i };
      const x = posto(a), y = posto(b); libera(a); libera(b); metti(x, b); metti(y, a);
      [a, b].forEach(i => i !== z.id && avvisa(i, 'Il Boss ha cambiato chi gioca, dai un\'occhiata.')); break;
    }
    case 'metti': { // solo nelle sfide a squadre grandi: x è la squadra, -1 per toglierlo
      sonoBoss(); fase('pronti'); if (!tuttiGiocano(c)) stop('Qui puoi solo scambiare due giocatori.'); if (!q || !q.dentro || z.a === r.pres || ![-1, 0, 1].includes(z.x)) stop('Scegli un giocatore.');
      const t = squadraDi(r, z.a); if (t === z.x) return s0; if (t >= 0 && r.sq[t].length < 2) stop('La squadra resterebbe vuota.');
      libera(z.a); if (t >= 0) r.sq[t] = r.sq[t].filter(i => i !== z.a); if (z.x >= 0) r.sq[z.x].push(z.a); break;
    }

    case 'punta': {
      attivo(); if (!r || r.fase !== 'pronti' || !c.bets.length) stop('Le scommesse sono chiuse.');
      if (r.pres === z.id) stop('Il presentatore non scommette.'); if (!(z.sq in r.p)) stop('Scegli su chi puntare.');
      if (inSfida(s, z.id)) { if (!tuttiGiocano(c) || !c.bets.includes('chi')) stop('Chi gioca non scommette.'); if (squadraDi(r, z.id) !== z.sq) stop('Puoi puntare solo sulla tua squadra.') }
      const gia = r.punt.filter(x => x.id === z.id).reduce((a, x) => a + x.x, 0); intero(z.x);
      if (gia + z.x > V.puntataMax) stop('Massimo {0} sbronzi a sfida.', V.puntataMax);
      const o = cent(quote(r)[z.sq]); if (z.q !== undefined && Math.abs(z.q - o) > .001) stop('La quota è appena cambiata, ricontrolla.');
      spendi(p, z.x); r.punt.push({ id: z.id, sq: z.sq, x: z.x, o }); r.p[z.sq] += z.x; break;
    }
    case 'vuole': attivo(); fase('pronti'); if (!r.sorsi || !inSfida(s, z.id)) stop('In questa sfida non hai sorsi in palio.'); r.vuole[z.id] = z.x ? 1 : 0; break;
    case 'assicura': {
      attivo(); if (!r || r.fase !== 'pronti' || !inSfida(s, z.id)) stop('Puoi assicurarti solo prima di una sfida in cui giochi.');
      if (r.ass[z.id] !== undefined) stop('Hai già l\'assicurazione.'); const x = assicura(s, r, p).prezzo; spendi(p, x); r.ass[z.id] = x; break;
    }
    case 'raddoppia': {
      attivo(); if (!r || r.fase !== 'pronti' || !inSfida(s, z.id) || !conPosta(s, r, p)) stop('Puoi raddoppiare solo prima di una sfida in cui giochi e hai sorsi in palio.');
      if (r.rad[z.id] !== undefined) stop('Hai già raddoppiato.'); const x = raddoppio(r, p); spendi(p, x); r.rad[z.id] = x; break;
    }
    case 'via': sonoBoss(); fase('pronti'); r.fase = 'gioco'; r.sq.flat().forEach(i => { if (r.sorsi && r.vuole[i] === undefined) r.vuole[i] = 0 });
      if (c.sp === 'peppa') { const k = mescola(['Peppa', 'Asso', 'Cavallo', 'Re']); r.carte = {}; r.sq.flat().forEach((i, j) => r.carte[i] = k[j]); r.sc = [] }
      if (c.bets.includes('conta')) r.dom = 0; if (c.bets.includes('linee')) r.av = c.detti.map(() => false);
      if (c.sp === 'parole') { r.tur = 0; r.ok = [[], []]; r.usato = [0, 0]; r.inT = 0 }
      break;

    // scommesse su un conteggio, come in Chi è più: il Boss conta e poi chiude
    case 'avvera': sonoBoss(); fase('gioco'); if (!r.av || !(z.x in r.av)) stop('Adesso non si può.'); r.av[z.x] = !r.av[z.x]; break;
    case 'domanda': sonoBoss(); fase('gioco'); if (!c.bets.includes('conta')) stop('Adesso non si può.'); r.dom = Math.max(0, r.dom + (z.x < 0 ? -1 : 1)); break;
    case 'insieme': sonoBoss(); fase('gioco'); if (!c.aSoglia) stop('Adesso non si può.'); risolvi(r.dom >= c.soglia ? r.sq.map((_, i) => i) : []); break;
    // La Peppa
    case 'scambio': attivo(); fase('gioco'); if (c.sp !== 'peppa' || !inSfida(s, z.id) || !inSfida(s, z.a) || z.a === z.id) stop('Questo scambio non si può fare.');
      if (r.sc.some(x => x.da === z.id)) stop('Prima aspetta che ti risponda.'); r.sc.push({ k: s.k++, da: z.id, a: z.a }); break;
    case 'accetta': { attivo(); fase('gioco'); const o = (r.sc || []).find(x => x.k === z.k && x.a === z.id); if (!o) return s0; r.sc = r.sc.filter(x => x !== o);
      if (z.x) { const t = r.carte[o.da]; r.carte[o.da] = r.carte[z.id]; r.carte[z.id] = t; avvisa(o.da, '{0} ha accettato, guarda che carta ti è arrivata.', '', p.nome) } else avvisa(o.da, '{0} si tiene la sua carta.', '', p.nome); break }
    case 'scopri': sonoBoss(); fase('gioco'); if (c.sp !== 'peppa') stop('Adesso non si può.'); risolvi([0, 1, 2, 3].filter(i => r.carte[r.sq[i][0]] !== 'Peppa')); break;
    // Reazione a catena
    case 'tempo': conduce(); fase('gioco'); if (c.sp !== 'parole' || r.fineT) stop('Adesso non si può.'); r.inT = ora; r.fineT = ora + V.tempoParole; break;
    case 'parola': { conduce(); fase('gioco'); if (!r.fineT || !(z.x in c.parole[r.tur])) stop('Fai partire il tempo.'); const o = r.ok[r.tur]; if (o.includes(z.x)) r.ok[r.tur] = o.filter(i => i !== z.x); else o.push(z.x);
      if (r.ok[r.tur].length === c.parole[r.tur].length) chiudiTurno(); break }
    case 'fineTurno': if (!r || r.fase !== 'gioco' || !r.fineT || (ora < r.fineT && s.boss !== z.id && r.pres !== z.id)) return s0; chiudiTurno(); break;

    case 'apriVoto': sonoBoss(); if (!r || r.fase !== 'gioco' || c.t !== 'S') stop('Adesso non si può.'); r.fase = 'voto'; r.fine = ora + V.tempoVoto; break;
    case 'vota': {
      attivo(); if (!r || r.fase !== 'voto') stop('Il voto è chiuso.'); if (inSfida(s, z.id)) stop('Chi gioca non vota.');
      if (!r.sq[z.sq] || ![1, 2, 3].includes(z.x)) stop('Questo voto non vale.'); if (!r.voti[z.id]) incassa(p, V.voto); r.voti[z.id] = [z.sq, z.x];
      if (dentro(s).every(g => inSfida(s, g.id) || r.voti[g.id])) chiudiVoto(); break;
    }
    case 'fineVoto': if (!r || r.fase !== 'voto' || (ora < r.fine && s.boss !== z.id)) return s0; if (ora < r.fine && !Object.keys(r.voti).length) stop('Non ha ancora votato nessuno.'); chiudiVoto(); break;
    case 'vince': sonoBoss(); if (!r || r.fase !== 'gioco' || c.t !== 'O' || c.aSoglia || c.sp === 'peppa' || !r.sq[z.sq]) stop('Adesso non si può.'); risolvi([z.sq]); break;
    case 'correggi': sonoBoss(); if (!r || r.fase !== 'fine' || c.aSoglia || c.sp === 'peppa' || !r.sq[z.sq]) stop('Non c\'è un risultato da correggere.'); storna(); delete r.bic; risolvi([z.sq]); break;
    case 'annulla': sonoBoss(); if (!r || !(aperto(s) || r.fase === 'fine')) stop('Non c\'è niente da annullare.'); annulla(); break;
    case 'finisci': sonoBoss(); if (aperto(s)) annulla(); s.off = []; delete s.sir; delete s.scelta; s.finita = ora; break;
    case 'salta': sonoBoss(); if (!aperto(s)) stop('Non c\'è una sfida da saltare.'); annulla(); return riduci(s, { t: 'prossima', id: z.id }, ora);

    // sell off di mercato: allo scoccare di ogni ora dall'inizio. "forza" serve solo alla prova contro i bot.
    case 'sirena': {
      const h = s.inizio ? Math.floor((ora - s.inizio) / V.ora) : 0;
      if (s.sir || !(h > (s.ore || 0) || (z.forza && s.inizio))) return s0;
      s.ore = Math.max(h, s.ore || 0); s.sir = { k: s.k++, fine: ora + V.sirena, chi: dentro(s).map(g => g.id), ok: {} };
      if (r) ['fine', 'fineT', 'inT'].forEach(k => { if (r[k]) r[k] += V.sirena + V.tolleranza }); break;
    }
    case 'bevuto': attivo(); if (!s.sir || !s.sir.chi.includes(z.id) || (s.sir.ok || {})[z.id]) return s0;
      if (ora > s.sir.fine + V.tolleranza) stop('Troppo tardi.');
      s.sir.ok = s.sir.ok || {}; s.sir.ok[z.id] = 1; if (!esente(s, p)) beve(p, 1);
      if (s.sir.chi.every(i => s.sir.ok[i] || !s.g[i].dentro)) chiudiSirena(); break;
    case 'fineSirena': if (!s.sir || ora <= s.sir.fine + V.tolleranza) return s0; chiudiSirena(); break;

    case 'bevi': attivo(); if (p.pausa > s.n) stop('Bevuta sospesa, per un po\' vai di acqua.'); spendi(p, V.sorso); beve(p, 1); break;
    case 'faiBere': attivo(); if (!q || !q.dentro || z.a === z.id) stop('Scegli un altro giocatore.'); spendi(p, V.sorso);
      s.off.push({ k: s.k++, da: z.id, a: z.a, n: 1 }); break;
    case 'rispondi': {
      attivo(); const o = s.off.find(x => x.k === z.k && x.a === z.id); if (!o) return s0; s.off = s.off.filter(x => x !== o);
      if (z.x) { beve(p, o.n); if (o.da) avvisa(o.da, '{0} ha bevuto il tuo sorso.', '', p.nome) }
      else { const x = rifiuto(s, p, o); if (x) spendi(p, x); if (o.da) avvisa(o.da, '{0} ha versato il tuo sorso nella pianta.', '', p.nome) } break;
    }
    case 'bonifico': attivo(); if (!q || !q.dentro || z.a === z.id) stop('Scegli un altro giocatore.'); intero(z.x); if (p.c < z.x) stop('Non hai abbastanza sbronzi.');
      p.c -= z.x; q.c += z.x; avvisa(q.id, '{0} ti ha fatto un bonifico di {1}.', 'soldi', p.nome, sbr(z.x)); avvisa(p.id, 'Bonifico di {0} a {1}.', 'inviato', sbr(z.x), q.nome); break;
    case 'scegli': attivo(); if (s.scelta) stop('La prossima sfida è già stata scelta.'); if (!adatte(s).some(c => c.id === z.c)) stop('Siete nel numero sbagliato per questa sfida.');
      spendi(p, V.scelta); s.scelta = { id: z.id, c: z.c }; break;
    case 'taxi': attivo(); if (aperto(s) && impegnato(s, z.id)) stop('Finisci prima la tua sfida.'); spendi(p, V.taxi); esce(p); break;

    case 'sbronzi': sonoBoss(); if (!q || !Number.isInteger(z.x)) stop('Questa cifra non va bene.'); q.c = Math.max(0, q.c + z.x); avvisa(q.id, 'Il Boss ti ha corretto gli sbronzi: {0}.', '', (z.x > 0 ? '+' : '') + z.x); break;
    case 'sorsi': sonoBoss(); if (!q || !Number.isInteger(z.x)) stop('Questa cifra non va bene.'); q.s = Math.max(0, q.s + z.x); break;
    case 'espelli': sonoBoss(); if (!q || !q.dentro) stop('Non è in partita.'); if (z.a === z.id) stop('Prima fai Boss qualcun altro.');
      if (aperto(s) && impegnato(s, z.a)) annulla(); esce(q); break;
    case 'comando': sonoBoss(); if (!q || !q.dentro) stop('Non è in partita.'); s.boss = z.a; avvisa(z.a, 'Ora il Boss sei tu.', 'boss'); break;
    default: stop('Qualcosa è andato storto, riprova.');
  }
  return s;

  function chiudiSirena() {
    const ok = s.sir.ok || {}, male = s.sir.chi.map(i => s.g[i]).filter(g => g.dentro && !ok[g.id] && !esente(s, g));
    male.forEach(g => { const x = Math.min(g.c, V.multa); if (x) spendi(g, x); g.multa = x });
    dentro(s).forEach(g => { const io = male.includes(g), altri = male.filter(x => x !== g).map(x => x.nome);
      avvisa(g.id, io ? 'Non hai fatto in tempo, hai perso {0}.' : altri.length ? 'Sell off finito. Multati: {0}.' : 'Sell off finito, vi siete salvati tutti.', '', io ? sbr(g.multa) : altri.join(', ')) });
    male.forEach(g => delete g.multa); delete s.sir;
  }
  function chiudiAsta() {
    const off = Object.keys(r.offerte).filter(i => r.offerte[i] > 0 && s.g[i] && s.g[i].dentro && s.g[i].c >= r.offerte[i]).map(i => [r.offerte[i], Math.random(), i]).sort((a, b) => b[0] - a[0] || b[1] - a[1]).slice(0, r.vendita);
    off.forEach(([x, , i]) => { spendi(s.g[i], x); r.pagati[i] = x; avvisa(i, 'Hai preso il biglietto per {0}, giochi tu.', '', sbr(x)) });
    let x = off.map(o => o[2]); const altri = n => chiama(s, dentro(s).map(g => g.id).filter(i => !x.includes(i)), n);
    if (x.length < r.vendita) x = x.concat(altri(r.vendita - x.length));
    if (c.pres) r.pres = altri(1)[0] || '';
    if (x.length < r.vendita || (c.pres && !r.pres)) { annulla(); return }
    dividi(r, c, x); prepara(s, r, c); r.fase = 'pronti'; delete r.fine;
  }
  function chiudiTurno() { r.usato[r.tur] = Math.min(V.tempoParole, ora - r.inT); r.fineT = 0; if (r.tur === 0) { r.tur = 1; return }
    const [a, b] = r.ok.map(x => x.length), [u, w] = r.usato; risolvi(a !== b ? [a > b ? 0 : 1] : u !== w && a ? [u < w ? 0 : 1] : [0, 1]) }
  // piccola 2, media 3, massima 4: vince chi riceve più da bere in tutto
  function chiudiVoto() { r.bic = r.sq.map(() => 0); Object.values(r.voti).forEach(([t, x]) => r.bic[t] += x + 1); const m = Math.max(...r.bic); delete r.fine; risolvi(r.bic.map((x, i) => x === m ? i : -1).filter(i => i >= 0)) }
  function risolvi(v) {
    r.fase = 'fine'; r.v = v; r.delta = {}; r.st = []; r.bev = {};
    const dai = (i, x) => { if (!s.g[i]) return; incassa(s.g[i], x); r.delta[i] = (r.delta[i] || 0) + x }, st = (i, k, x) => { if (s.g[i]) { s.g[i][k] += x; r.st.push([i, k, x]) } };
    r.sq.forEach((t, k) => { const vinto = v.includes(k); t.forEach(i => { const g = s.g[i]; if (!g) return;
      const rim = assicura(s, r, g).rimborso; dai(i, vinto ? r.vince : r.partecipa); if (!vinto && r.ass[i] !== undefined) dai(i, rim);
      st(i, 'g', 1); st(i, 'gio', 1); if (vinto) st(i, 'vin', 1);
      const n = r.sorsi ? sorsi(r, i, vinto) : c.bevi === 2 && !vinto ? V.posta : 0;
      if (n && !esente(s, g)) { r.bev[i] = n; s.off.push({ k: s.k++, da: '', a: i, n, sf: s.n, premio: r.sorsi && !!r.vuole[i] }) }
      if (c.stima && !esente(s, g)) { const b = 1 + Math.ceil(r.dom / 2); beve(g, b); r.bev[i] = b } }) });
    if (r.pres) { dai(r.pres, r.partecipa); st(r.pres, 'g', 1) }
    const pari = c.sp !== 'peppa' && v.length === r.sq.length, op = opzioni(c, r); // col pareggio le puntate su chi vince si restituiscono
    const presa = op.map(([k, i]) => k === 'conta' ? r.dom >= c.conte[i][0] : k === 'linee' ? r.av[i] : c.sp === 'peppa' ? !v.includes(i) : v.includes(i));
    r.punt.forEach(b => { b.esito = pari && op[b.sq][0] === 'chi' ? b.x : presa[b.sq] ? Math.round(b.x * b.o) : 0; if (b.esito) dai(b.id, b.esito); st(b.id, 'sco', 1); st(b.id, 'net', b.esito - b.x);
      const g = s.g[b.id]; if (g) g.b = (g.b || []).concat([[s.n, r.c, linea(s, r, b.sq), b.x, b.o, b.esito]]).slice(-30) });
  }
  function storna() { Object.values(s.g).forEach(g => { if (g.b) g.b = g.b.filter(x => x[0] !== s.n) }); Object.entries(r.delta || {}).forEach(([i, x]) => { const g = s.g[i]; if (g) { const y = Math.min(g.c, x); g.c -= y; s.cassa += y } });
    (r.st || []).forEach(([i, k, x]) => { if (s.g[i]) s.g[i][k] -= x }); if (c.stima) Object.entries(r.bev || {}).forEach(([i, x]) => { if (s.g[i]) s.g[i].s = Math.max(0, s.g[i].s - x) });
    s.off = s.off.filter(o => o.sf !== s.n); r.delta = {}; r.st = []; r.bev = {} }
  // toglie a un giocatore tutto ciò che ha speso in questa sfida e glielo ridà
  function libera(i) { const g = s.g[i]; ['pagati', 'ass', 'rad'].forEach(k => { if (r[k][i] !== undefined) { if (g) incassa(g, r[k][i]); delete r[k][i] } }); delete r.vuole[i];
    r.punt = r.punt.filter(b => { if (b.id !== i) return true; if (g) incassa(g, b.x); r.p[b.sq] -= b.x; return false }) }
  function annulla() { if (r.fase === 'fine') storna(); Object.keys(s.g).forEach(libera); r.fase = 'annullata'; delete r.fine; delete r.fineT }
  function esce(g) { g.dentro = false; s.off = s.off.filter(o => o.a !== g.id);
    if (r && r.fase === 'asta') delete r.offerte[g.id]; else if (r && r.fase === 'pronti') libera(g.id);
    if (s.boss === g.id) { const x = dentro(s)[0]; if (x) { s.boss = x.id; avvisa(x.id, 'Ora il Boss sei tu.', 'boss') } } }
}
function esente(s, p) { return (p.limite > 0 && p.s >= p.limite) || p.pausa > s.n }
// quanto costa versare nella pianta: niente se è un premio, se sei oltre il limite o se non hai abbastanza sbronzi
function rifiuto(s, p, o) { const x = V.rifiuto * o.n; return o.premio || esente(s, p) || p.c < x ? 0 : x }
function entra(s, z) {
  const nome = String(z.nome || '').trim().slice(0, 14); if (!nome) stop('Scrivi il tuo nome.');
  const x = s.g[z.id] || Object.values(s.g).find(g => g.nome.toLowerCase() === nome.toLowerCase());
  if (x && x.id !== z.id && !z.sono) { const e = new Error('Nome già preso.'); e.gioco = true; e.doppio = x.id; throw e }
  const sesso = z.sesso === 'm' || z.sesso === 'f' ? z.sesso : ''; if (!x && !sesso) stop('Scegli maschio o femmina.');
  if (x) { if (!x.dentro) { x.dentro = true; if (x.c < V.inizio) { x.c = V.inizio } } return }
  if (Object.keys(s.g).length >= 30) stop('La stanza è piena.');
  const d = dentro(s), m = d.length ? d.reduce((a, g) => a + g.g, 0) / d.length : 0;
  s.g[z.id] = { id: z.id, nome, sesso, vin: 0, gio: 0, sco: 0, net: 0, c: V.inizio, s: 0, limite: Number.isInteger(z.limite) && z.limite > 0 ? z.limite : 0, g: Math.round(m), dentro: true, pausa: 0, da: Object.keys(s.g).length };
  s.cassa += V.cassa;
}
function chiama(s, ids, k) { const o = [], pool = ids.slice(), mu = pool.reduce((a, i) => a + s.g[i].g, 0) / (pool.length || 1);
  while (o.length < k && pool.length) { const i = pesato(pool, pool.map(j => Math.exp(-V.spinta * (s.g[j].g - mu)))); pool.splice(pool.indexOf(i), 1); o.push(i) } return o }
function dividi(r, c, ids) { const m = mescola(ids), n = c.n, h = m.length / n; r.sq = Array.from({ length: n }, (_, i) => m.slice(i * h, (i + 1) * h)) }
// premi e quote di partenza, quando le squadre sono fatte
function prepara(s, r, c) { const n = r.sq.flat().length + (r.pres ? 1 : 0), w = c.aSoglia ? r.sq.flat().length : c.sp === 'peppa' ? 3 : Math.max(...r.sq.map(t => t.length));
  const u = V.quotaCassa * s.cassa / (n + 4 * w); r.partecipa = V.partecipa; r.vince = Math.max(V.vinciMin, Math.min(V.vinciMax, Math.round(5 * u)));
  const op = opzioni(c, r); r.base = op.map(([k, i]) => k === 'conta' ? c.conte[i][1] : k === 'linee' ? c.detti[i][1] : c.q ? c.q[i] : r.sq.length); r.gr = op.map(o => c.bets.indexOf(o[0])); r.p = r.base.map(() => 0) }
// nomi da mostrare: la squadra, e ciò su cui si può puntare. Un elenco è un testo da tradurre, una stringa no
const squadra = (s, r, i) => { const c = mazzo(s)[r.c]; return unoPerUno(c) ? (s.g[r.sq[i][0]] || {}).nome || '' : [(c.f === 'mf' ? ['Maschi', 'Femmine'] : ['Rossi', 'Bianchi'])[i]] };
const linea = (s, r, x) => { const c = mazzo(s)[r.c], [k, i] = opzioni(c, r)[x]; return k === 'conta' ? ['Almeno {0} {1}', c.conte[i][0], c.orig ? [c.unita] : c.unita] : k === 'linee' ? c.detti[i][0] : squadra(s, r, i) };
G.Motore = { mazzo, completa, pulisci, squadra, linea, opzioni, unoPerUno, squadreDi, PESO: 24000, CARTE: 60, V, FORMATI, MAZZO, LIVELLI, livello, quote, cent, dentro, inSfida, impegnato, squadraDi, tuttiGiocano, conPosta, aperto, adatte, assicura, raddoppio, sorsi, rifiuto, esente, scaduta, VITA, riduci };
})(typeof window === 'undefined' ? globalThis : window);
