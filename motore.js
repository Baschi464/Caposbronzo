/* Caposbronzo: motore delle regole.
   riduci(stato, azione, adesso) restituisce un nuovo stato, oppure lancia un errore con un testo da mostrare.
   Non tocca la pagina né la rete: ogni telefono lo esegue dentro una transazione. */
(function (G) {
const V = { inizio: 20, partecipa: 2, vinciMin: 7, vinciMax: 13, voto: 1, sorso: 4, rifiuto: 3, scelta: 15, taxi: 40, raddoppio: 5, assSorsi: 4, assDoppi: 8,
  posta: 3, puntataMax: 10, K: 10, cassa: 25, quotaCassa: .2, spinta: .4, tempoAsta: 25000, tempoVoto: 40000, tempoParole: 120000, minimo: 4, pausa: 3,
  ora: 3600000, sirena: 20000, tolleranza: 1500, multa: 10 };
const FORMATI = { '1v1': '1 contro 1', '2v2': '2 contro 2', '3v3': '3 contro 3', '4': 'Tutti contro tutti', meta: 'Metà contro metà', mf: 'Maschi contro femmine' };
/* Il mazzo. t: 'S' decide il pubblico col bicchierometro, 'O' il risultato è evidente e si scommette.
   asta: tutti i posti si vendono. pres: serve un presentatore. bevi: si beve durante la sfida, quindi niente sorsi in palio.
   sp: sfida con una parte speciale nell'app. una: ha parole segrete, quindi esce una volta sola. */
const D = '1v1';
const MAZZO = [
  { f: D, t: 'O', sp: 'piu', bevi: 1, nome: 'Chi è più', testo: 'I due si mettono di schiena con un bicchiere in mano e il pubblico fa domande, tipo "chi è più alto?". Chi pensa di essere lui beve un sorso. Se nessuno beve si resta lì finché uno dei due cede.\nQuando bevono insieme la sfida è finita. Se a quel punto hanno superato almeno 5 domande vincono tutti e due, altrimenti perdono tutti e due.' },
  { f: D, t: 'S', nome: 'Aura battle', testo: 'Vi mettete uno davanti all\'altro e fate vedere chi ha più aura. Contano pose, sguardi e camminate.' },
  { f: D, t: 'S', nome: 'La miglior scusa per paccare sesso', testo: 'State per finire a letto con qualcuno e volete tirarvi indietro. Avete una scusa a testa, vince la migliore.' },
  { f: D, t: 'S', nome: 'Roast battle', testo: 'Avete due minuti a testa per insultare l\'altro come si deve. Quando non è il vostro turno state zitti e incassate.' },
  { f: D, t: 'S', nome: 'Chi fischietta meglio', testo: 'Fischiettate una canzone ciascuno. Vince chi ci mette più espressività artistica, anche se stona.' },
  { f: D, t: 'O', nome: 'Trentatré tigri contro trentatré tigri', testo: 'Lo dite uno alla volta, sempre più veloce. Perde il primo che sbaglia o si inceppa.' },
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
  { f: '4', t: 'O', sp: 'peppa', bevi: 1, nome: 'La Peppa', testo: 'Ognuno dei quattro riceve una carta sul telefono, e una è la Peppa. Potete proporvi scambi, ma chi accetta non sa cosa sta prendendo.\nQuando il Boss scopre le carte, chi ha la Peppa beve e gli altri tre vincono.' },
  { f: '4', t: 'O', sp: 'equilibrio', bevi: 1, nome: 'Equilibrio', testo: 'Tutti su un piede solo. Chi mette giù l\'altro è fuori.\nVince l\'ultimo rimasto, gli altri tre bevono.' },
  { f: '4', t: 'S', asta: 1, pres: 1, nome: 'Rap battle', testo: 'Fate una strofa a testa. Il presentatore vi chiama uno per volta e scalda il pubblico.' },
  { f: 'meta', t: 'O', sp: 'mimo', una: 1, nome: 'Il capitano mima', parole: [['Berlusconi', 'velina'], ['Donald Trump', 'Epstein']], testo: 'Il capitano mima due parole alla sua squadra senza parlare. Si gioca in contemporanea e vince la squadra che le indovina prima tutte e due.\nSul telefono vedete le parole degli avversari, così controllate che non barino.' },
  { f: 'meta', t: 'O', pres: 1, sp: 'indovinello', nome: 'L\'indovinello', testo: 'Il presentatore legge un indovinello a tutti e vince la prima squadra che lo risolve.', dom: 'Vola ma non ha ali. Colpisce ma non ha pugni. Parte ma non arriva da nessuna parte. O lo ami o lo odi.', ris: 'il fumo' },
  { f: 'mf', t: 'O', nome: 'Beer pong', testo: 'Una squadra per lato del tavolo, un tiro a testa a turno. Vince chi fa fuori prima tutti i bicchieri degli altri.' }
].map((c, i) => { const k = { '1v1': 2, '2v2': 4, '3v3': 6, '4': 4, meta: 6, mf: 4 }[c.f];
  if (c.sp === 'parole') c.testo = 'In ogni squadra uno indovina e gli altri due gli fanno la domanda, una parola a testa per volta. Quando ha capito dice "stop" e dà la risposta.\nAvete due minuti e 5 parole. Il presentatore fa partire il tempo e segna quelle giuste. Se finite pari vince la squadra più veloce.';
  return { id: i, k, min: k + (c.t === 'S' ? 2 : c.pres ? 1 : 0), ...c } });
const LIVELLI = [
  { da: 0, nome: 'Asciutto', msg: 'Sei un po\' ridicolo.' }, { da: 5, nome: 'Allegro', msg: 'Brillo check.' },
  { da: 10, nome: 'Brillo', msg: 'Le tue offerte all\'asta iniziano a preoccuparci.' }, { da: 15, nome: 'Basta così', msg: 'Bevuta sospesa, per un po\' vai di acqua.' }];
const livello = s => LIVELLI.reduce((a, l, i) => s >= l.da ? i : a, 0);
const stop = m => { const e = new Error(m); e.gioco = true; throw e };
const caso = a => a[Math.floor(Math.random() * a.length)];
const mescola = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const pesato = (a, w) => { let x = Math.random() * w.reduce((p, q) => p + q, 0); for (let i = 0; i < a.length; i++) if ((x -= w[i]) < 0) return a[i]; return a[a.length - 1] };
const dentro = s => Object.values(s.g).filter(p => p.dentro);
const inSfida = (s, id) => !!s.r && (s.r.sq || []).some(t => t.includes(id));
const impegnato = (s, id) => inSfida(s, id) || (!!s.r && s.r.pres === id);
const squadraDi = (r, id) => r.sq.findIndex(t => t.includes(id));
// quote: ogni linea parte dalla sua quota base e scende con le puntate, mentre le altre salgono
const quote = r => { const n = r.p.length, P = r.p.reduce((a, x) => a + x, 0), b = r.base; return r.p.map((x, i) => Math.max(1.05, b[i] / n * (P + n * V.K) / (x + V.K))) };
const sbr = x => x + (x === 1 ? ' sbronzo' : ' sbronzi'), srs = x => x + (x === 1 ? ' sorso' : ' sorsi');
const cent = x => Math.round(x * 100) / 100;
const aperto = s => !!s.r && ['asta', 'pronti', 'gioco', 'voto'].includes(s.r.fase);
const tuttiGiocano = c => c.f === 'meta' || c.f === 'mf';
const conPosta = (s, r, p) => !!r.sorsi && !esente(s, p);
const assicura = (s, r, p) => { const d = r.vince - r.partecipa; return { prezzo: Math.max(1, Math.ceil(d * .3)) + (conPosta(s, r, p) ? (r.rad[p.id] ? V.assDoppi : V.assSorsi) : 0), rimborso: Math.max(1, Math.floor(d * .7)) } };
const raddoppio = (r, p) => V.raddoppio + (r.ass[p.id] !== undefined ? V.assDoppi - V.assSorsi : 0);
// sorsi: chi vince ottiene ciò che ha scelto, chi perde il contrario. L'assicurazione salva la scelta, ma chi voleva bere ne perde uno.
const sorsi = (r, id, vinto) => { const n = V.posta * (r.rad[id] !== undefined ? 2 : 1), v = !!r.vuole[id], a = r.ass[id] !== undefined; return vinto ? (v ? n : 0) : a ? (v ? n - 1 : 0) : v ? 0 : n };
const adatte = s => { const n = dentro(s).length, m = dentro(s).filter(p => p.sesso === 'm').length, f = dentro(s).filter(p => p.sesso === 'f').length;
  return MAZZO.filter(c => n >= c.min && !(c.una && s.usate.includes(c.id)) && (c.f !== 'mf' || (s.mf && m >= 2 && f >= 2))) };

function riduci(s0, z, ora) {
  if (z.t === 'crea') {
    if (s0 && !s0.finita && s0.ts > ora - 864e5 && Object.keys(s0.g).length) stop('Questo codice è già preso, riprova.');
    const s = { v: 2, codice: z.codice, boss: z.id, mf: !!z.mf, g: {}, n: 0, r: null, cassa: 0, off: [], ev: [], k: 1, usate: [], ts: ora };
    entra(s, z); return s;
  }
  if (!s0) stop('Questa stanza non esiste.');
  if (s0.finita) stop('La partita è finita.');
  const s = JSON.parse(JSON.stringify(s0)); s.ts = ora;
  const p = s.g[z.id], r = s.r, q = s.g[z.a], c = r && MAZZO[r.c];
  const sonoBoss = () => { if (s.boss !== z.id) stop('Solo il Boss può farlo.') };
  const attivo = () => { if (!p || !p.dentro) stop('Non sei in partita.') };
  const conduce = () => { if (s.boss !== z.id && r.pres !== z.id) stop('Lo fa il presentatore.') };
  const fase = (...f) => { if (!r || !f.includes(r.fase)) stop('Adesso non si può.') };
  const intero = x => { if (!Number.isInteger(x) || x < 1) stop('Questa cifra non va bene.'); return x };
  // spese e premi passano dalla cassa nascosta
  const spendi = (g, x) => { if (g.c < x) stop('Non hai abbastanza sbronzi.'); g.c -= x; s.cassa += x };
  const incassa = (g, x) => { g.c += x; s.cassa = Math.max(0, s.cassa - x) };
  const avvisa = (a, testo, tipo) => { s.ev.push({ k: s.k++, a, testo, tipo: tipo || 'info' }); s.ev = s.ev.slice(-60) };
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
      if (dentro(s).length < V.minimo) stop('Servono almeno ' + V.minimo + ' giocatori.');
      let ok = adatte(s), c = s.scelta && ok.find(x => x.id === s.scelta.c);
      if (!c) { if (!ok.length) stop('Siete nel numero sbagliato per tutte le sfide rimaste.');
        let nuove = ok.filter(x => !s.usate.includes(x.id));
        if (!nuove.length) { const ult = r ? r.c : -1; s.usate = s.usate.filter(i => MAZZO[i].una || i === ult); nuove = ok.filter(x => !s.usate.includes(x.id)); if (!nuove.length) nuove = ok }
        const diverse = r ? nuove.filter(x => x.f !== MAZZO[r.c].f) : nuove; c = caso(diverse.length ? diverse : nuove) }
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
      attivo(); if (!r || r.fase !== 'pronti' || c.t !== 'O') stop('Le scommesse sono chiuse.');
      if (r.pres === z.id) stop('Il presentatore non scommette.'); if (!(z.sq in r.p)) stop('Scegli su chi puntare.');
      if (inSfida(s, z.id)) { if (!tuttiGiocano(c)) stop('Chi gioca non scommette.'); if (squadraDi(r, z.id) !== z.sq) stop('Puoi puntare solo sulla tua squadra.') }
      const gia = r.punt.filter(x => x.id === z.id).reduce((a, x) => a + x.x, 0); intero(z.x);
      if (gia + z.x > V.puntataMax) stop('Massimo ' + V.puntataMax + ' sbronzi a sfida.');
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
      if (c.sp === 'piu') r.dom = 0;
      if (c.sp === 'parole') { r.tur = 0; r.ok = [[], []]; r.usato = [0, 0]; r.inT = 0 }
      break;

    // Chi è più: il Boss conta le domande superate
    case 'domanda': sonoBoss(); fase('gioco'); if (c.sp !== 'piu') stop('Adesso non si può.'); r.dom = Math.max(0, r.dom + (z.x < 0 ? -1 : 1)); break;
    case 'insieme': sonoBoss(); fase('gioco'); if (c.sp !== 'piu') stop('Adesso non si può.'); risolvi(r.dom >= 5 ? [0, 1] : []); break;
    // La Peppa
    case 'scambio': attivo(); fase('gioco'); if (c.sp !== 'peppa' || !inSfida(s, z.id) || !inSfida(s, z.a) || z.a === z.id) stop('Questo scambio non si può fare.');
      if (r.sc.some(x => x.da === z.id)) stop('Prima aspetta che ti risponda.'); r.sc.push({ k: s.k++, da: z.id, a: z.a }); break;
    case 'accetta': { attivo(); fase('gioco'); const o = (r.sc || []).find(x => x.k === z.k && x.a === z.id); if (!o) return s0; r.sc = r.sc.filter(x => x !== o);
      if (z.x) { const t = r.carte[o.da]; r.carte[o.da] = r.carte[z.id]; r.carte[z.id] = t; avvisa(o.da, p.nome + ' ha accettato, guarda che carta ti è arrivata.') } else avvisa(o.da, p.nome + ' si tiene la sua carta.'); break }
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
    case 'vince': sonoBoss(); if (!r || r.fase !== 'gioco' || c.t !== 'O' || c.sp === 'piu' || c.sp === 'peppa' || !r.sq[z.sq]) stop('Adesso non si può.'); risolvi([z.sq]); break;
    case 'correggi': sonoBoss(); if (!r || r.fase !== 'fine' || c.sp === 'piu' || c.sp === 'peppa' || !r.sq[z.sq]) stop('Non c\'è un risultato da correggere.'); storna(); delete r.bic; risolvi([z.sq]); break;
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
      if (z.x) { beve(p, o.n); if (o.da) avvisa(o.da, p.nome + ' ha bevuto il tuo sorso.') }
      else { const x = rifiuto(s, p, o); if (x) spendi(p, x); if (o.da) avvisa(o.da, p.nome + ' ha versato il tuo sorso nella pianta.') } break;
    }
    case 'bonifico': attivo(); if (!q || !q.dentro || z.a === z.id) stop('Scegli un altro giocatore.'); intero(z.x); if (p.c < z.x) stop('Non hai abbastanza sbronzi.');
      p.c -= z.x; q.c += z.x; avvisa(q.id, p.nome + ' ti ha fatto un bonifico di ' + sbr(z.x) + '.', 'soldi'); avvisa(p.id, 'Bonifico di ' + sbr(z.x) + ' a ' + q.nome + '.', 'inviato'); break;
    case 'scegli': attivo(); if (s.scelta) stop('La prossima sfida è già stata scelta.'); if (!adatte(s).some(c => c.id === z.c)) stop('Siete nel numero sbagliato per questa sfida.');
      spendi(p, V.scelta); s.scelta = { id: z.id, c: z.c }; break;
    case 'taxi': attivo(); if (aperto(s) && impegnato(s, z.id)) stop('Finisci prima la tua sfida.'); spendi(p, V.taxi); esce(p); break;

    case 'sbronzi': sonoBoss(); if (!q || !Number.isInteger(z.x)) stop('Questa cifra non va bene.'); q.c = Math.max(0, q.c + z.x); avvisa(q.id, 'Il Boss ti ha corretto gli sbronzi: ' + (z.x > 0 ? '+' : '') + z.x + '.'); break;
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
      avvisa(g.id, io ? 'Non hai fatto in tempo, hai perso ' + sbr(g.multa) + '.' : altri.length ? 'Sell off finito. Multati: ' + altri.join(', ') + '.' : 'Sell off finito, vi siete salvati tutti.') });
    male.forEach(g => delete g.multa); delete s.sir;
  }
  function chiudiAsta() {
    const off = Object.keys(r.offerte).filter(i => r.offerte[i] > 0 && s.g[i] && s.g[i].dentro && s.g[i].c >= r.offerte[i]).map(i => [r.offerte[i], Math.random(), i]).sort((a, b) => b[0] - a[0] || b[1] - a[1]).slice(0, r.vendita);
    off.forEach(([x, , i]) => { spendi(s.g[i], x); r.pagati[i] = x; avvisa(i, 'Hai preso il biglietto per ' + sbr(x) + ', giochi tu.') });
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
      const n = r.sorsi ? sorsi(r, i, vinto) : c.sp === 'piu' ? 0 : vinto ? 0 : V.posta;
      if (n && !esente(s, g)) { r.bev[i] = n; s.off.push({ k: s.k++, da: '', a: i, n, sf: s.n, premio: r.sorsi && !!r.vuole[i] }) }
      if (c.sp === 'piu' && !esente(s, g)) { const b = 1 + Math.ceil(r.dom / 2); beve(g, b); r.bev[i] = b } }) });
    if (r.pres) { dai(r.pres, r.partecipa); st(r.pres, 'g', 1) }
    const pari = c.sp !== 'piu' && c.sp !== 'peppa' && v.length === r.sq.length;
    const linee = c.sp === 'piu' ? [r.dom >= 5, r.dom >= 8] : r.sq.map((t, i) => c.sp === 'peppa' ? !v.includes(i) : v.includes(i));
    r.punt.forEach(b => { b.esito = pari ? b.x : linee[b.sq] ? Math.round(b.x * b.o) : 0; if (b.esito) dai(b.id, b.esito); st(b.id, 'sco', 1); st(b.id, 'net', b.esito - b.x);
      const g = s.g[b.id]; if (g) g.b = (g.b || []).concat([[s.n, r.c, su(b.sq), b.x, b.o, b.esito]]).slice(-30) });
  }
  // il nome di ciò su cui si è puntato, da tenere nella lista delle scommesse
  function su(i) { return c.sp === 'piu' ? ['Almeno 5 domande', 'Almeno 8 domande'][i] : c.f === '1v1' || c.f === '4' ? (s.g[r.sq[i][0]] || {}).nome || '' : (c.f === 'mf' ? ['Maschi', 'Femmine'] : ['Rossi', 'Bianchi'])[i] }
  function storna() { Object.values(s.g).forEach(g => { if (g.b) g.b = g.b.filter(x => x[0] !== s.n) }); Object.entries(r.delta || {}).forEach(([i, x]) => { const g = s.g[i]; if (g) { const y = Math.min(g.c, x); g.c -= y; s.cassa += y } });
    (r.st || []).forEach(([i, k, x]) => { if (s.g[i]) s.g[i][k] -= x }); if (c.sp === 'piu') Object.entries(r.bev || {}).forEach(([i, x]) => { if (s.g[i]) s.g[i].s = Math.max(0, s.g[i].s - x) });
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
function dividi(r, c, ids) { const m = mescola(ids), n = c.f === '4' ? 4 : 2, h = m.length / n; r.sq = Array.from({ length: n }, (_, i) => m.slice(i * h, (i + 1) * h)) }
// premi e quote di partenza, quando le squadre sono fatte
function prepara(s, r, c) { const n = r.sq.flat().length + (r.pres ? 1 : 0), w = c.sp === 'piu' ? 2 : c.sp === 'peppa' ? 3 : Math.max(...r.sq.map(t => t.length));
  const u = V.quotaCassa * s.cassa / (n + 4 * w); r.partecipa = V.partecipa; r.vince = Math.max(V.vinciMin, Math.min(V.vinciMax, Math.round(5 * u)));
  r.base = c.sp === 'piu' ? [2, 3] : r.sq.map(() => r.sq.length); r.p = r.base.map(() => 0) }
G.Motore = { V, FORMATI, MAZZO, LIVELLI, livello, quote, cent, dentro, inSfida, impegnato, squadraDi, tuttiGiocano, conPosta, aperto, adatte, assicura, raddoppio, sorsi, rifiuto, esente, srs, riduci };
})(typeof window === 'undefined' ? globalThis : window);
