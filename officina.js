/* Caposbronzo: le schermate dei mazzi, prima di entrare in una stanza.
   Leggono e cambiano un Mazzo, non sanno come viene salvato o pubblicato. */
window.Officina = function ({ $, E, btn, toast, mem, online, collega, esci, link, autore }) {
const M = Motore, { Mazzo, Archivio, Vetrina } = Mazzi, archivio = new Archivio(mem), vetrina = new Vetrina(collega, mem);
// p: pagina aperta. m: mazzo aperto. mio: si può modificare. i, c: sfida nell'editor. tolta: ultima sfida tolta. voce: ciò che si sa del mazzo pubblicato aperto. cerca: testo cercato
const st = { p: '', m: null, mio: false, i: -1, c: null, tolta: null, sic: 0, lista: null, pub: '', voce: null, cerca: '' };
const scelto = () => archivio.prendi(mem.get('mazzo'));
const quante = n => N('sfida', n);
// tt: testo di una sfida, tradotto se è originale. nomeM: idem per il nome del mazzo originale
const tt = (c, k) => c.orig ? T(c[k]) : c[k], nomeM = m => m.fisso ? T(m.nome) : m.nome, rossi = i => T(['Rossi', 'Bianchi'][i]);
const parole = (c, i) => c.orig ? c.parole[i].map(w => T(w)) : c.parole[i], temi = (c, i) => c.orig ? T(c.temi[i]) : c.temi[i];
const scelte = (k, l, v) => `<div class="chips due">${l.map(([x, t]) => `<button data-f="oSet" data-x="${k} ${x}" aria-pressed="${String(v) === String(x)}">${t}</button>`).join('')}</div>`;
const campo = (k, t, v, n, sotto = '', modo = '') => `<div><label for="c-${k}"><b>${t}</b></label>${sotto ? `<p class="sm">${sotto}</p>` : ''}<input type="text" id="c-${k}" data-c="${k}" maxlength="${n}" value="${E(v)}" autocomplete="off" ${modo}></div>`;
const area = (k, t, v, n, sotto = '') => `<div><label for="c-${k}"><b>${t}</b></label>${sotto ? `<p class="sm">${sotto}</p>` : ''}<textarea id="c-${k}" data-c="${k}" maxlength="${n}" rows="4">${E(v)}</textarea></div>`;
const virgola = x => ['en', 'ja'].includes(Lingue.attuale) ? String(x) : String(x).replace('.', ','), numero = x => parseFloat(String(x).replace(',', '.'));
const tipo = c => [T(M.FORMATI[c.f]), c.t === 'S' ? T('vota il pubblico') : !c.bets.length ? '' : T('si scommette'), c.pres ? T('presentatore') : '', c.asta ? T('asta') : ''].filter(Boolean).join(', ');

// l'elenco arriva già in ordine di stelle, la ricerca lo filtra soltanto
const piano = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const trovati = () => { const q = piano(st.cerca).split(/\s+/).filter(Boolean), l = st.lista.filter(x => { const t = piano(x.nome + ' ' + x.autore); return q.every(w => t.includes(w)) });
  return l.slice(0, 60).map(x => `<button class="it" data-f="oApri" data-x="${E(x.id)}"><span><b>${E(x.nome)}</b>${quante(x.quante)}${x.autore ? ', ' + T('di {0}', E(x.autore)) : ''}</span><em aria-label="${E(T('Stelle: {0}', x.stelle))}">★ ${x.stelle}</em></button>`).join('') || `<p style="padding:14px 0">${T('Nessun mazzo trovato.')}</p>` };

const pagine = {
  mazzi() { const s = scelto(), riga = m => `<button class="it" data-f="oMazzo" data-x="${m.id}"><span><b>${E(nomeM(m))}</b>${quante(m.carte.length)}</span>${m.id === s.id ? `<span class="tag" style="flex:none">${T('In uso')}</span>` : ''}</button>`;
    return [T('Mazzi di sfide'), `<div class="card">${riga(Mazzo.originale())}${archivio.tutti().map(riga).join('')}</div>${btn('oNuovo', T('Crea un mazzo vuoto'))}<br>${btn('oVetrina', T('Mazzi pubblicati'), 'q')}<p style="margin-top:14px" class="chiaro">${T('I tuoi mazzi restano salvati su questo telefono.')}</p>`] },
  mazzo() { const m = st.m, inUso = scelto().id === m.id, mio = st.pub ? vetrina.mio(st.pub) : st.mio && vetrina.copiaDi(m.id), voce = st.voce;
    const leva = mio ? btn('oRitira', st.sic === 3 ? T('Tocca ancora per toglierlo') : T('Togli dai pubblicati'), 'q', mio.id) : '';
    const riga = c => `<div class="rig"><button class="it" data-f="oSfida" data-x="${c.id}"><span><b>${E(tt(c, 'nome'))}</b>${tipo(c)}</span></button>${st.mio ? `<button class="via" data-f="oTogli" data-x="${c.id}" aria-label="${E(T('Togli {0}', tt(c, 'nome')))}">✕</button>` : ''}</div>`;
    const sopra = st.pub ? btn('oUsa', T('Usa questo mazzo')) + btn('oScarica', T('Scarica questo mazzo'), 'q') : m.fisso ? btn('oUsa', inUso ? T('È il mazzo in uso') : T('Usa questo mazzo'), '', '', inUso) + btn('oCopia', T('Fai una copia da modificare'), 'q')
      : btn('oUsa', inUso ? T('È il mazzo in uso') : T('Usa questo mazzo'), '', '', inUso || !m.carte.length);
    return [st.pub ? T('Anteprima') : T('Mazzo'), `<div class="card col">${st.mio ? campo('nomeMazzo', T('Nome del mazzo'), m.nome, 30) : `<h2>${E(nomeM(m))}</h2>`}<p>${quante(m.carte.length)}${m.autore ? ', ' + T('di {0}', E(m.autore)) : ''}${voce ? `, ★ ${voce.stelle}` : ''}</p>${sopra}${st.pub && !mio ? btn('oStella', vetrina.voto(st.pub) ? T('Togli la stella') : '★ ' + T('Dai una stella'), 'q') : ''}</div>
      ${st.mio ? `<div class="two" style="margin-bottom:16px">${btn('oCrea', T('Crea una sfida'))}${btn('oAggiungi', T('Prendi dalle originali'), 'q')}</div>` : ''}
      ${st.tolta ? `<div style="margin-bottom:16px">${btn('oRimetti', T('Rimetti "{0}"', E(st.tolta.nome)), 'w')}</div>` : ''}
      <div class="card">${m.sfide.map(riga).join('') || `<p>${T('Il mazzo è vuoto.')}</p>`}</div>
      ${st.pub ? leva : ''}${st.mio ? `<div class="col">${mio ? `<p class="chiaro">${T('È pubblicato. Se lo modifichi, gli altri vedono le modifiche solo quando lo aggiorni.')}</p>${btn('oAggiorna', T('Aggiorna il mazzo pubblicato'))}${btn('oLink', T('Copia il link'), 'q', mio.id)}${leva}` : btn('oPubblica', st.sic === 1 ? T('Tocca ancora per pubblicarlo') : T('Pubblica il mazzo'), 'q')}${st.sic === 1 ? `<p class="chiaro">${autore() ? T('Lo vedranno tutti, con la firma {0}. Puoi toglierlo quando vuoi, ma solo da questo telefono.', E(autore())) : T('Lo vedranno tutti. Puoi toglierlo quando vuoi, ma solo da questo telefono.')}</p>` : ''}${btn('oElimina', st.sic === 2 ? T('Tocca ancora per eliminarlo') : T('Elimina il mazzo'), 'r')}</div>` : ''}`] },
  leggi() { const c = st.c, o = (t, v) => v ? `<div class="box"><p class="sm">${t}</p><p>${E(v)}</p></div>` : '';
    return [T('Sfida'), `<div class="card col"><p class="sm">${tipo(c)}</p><h2>${E(tt(c, 'nome'))}</h2>${tt(c, 'testo').split('\n').map(x => `<p style="font-size:18px">${E(x)}</p>`).join('')}
      ${o(T('Scommesse'), c.conte.map(l => [T('Almeno {0} {1}', l[0], tt(c, 'unita')), l[1]]).concat(c.detti).map(l => T('{0} a {1}', l[0], Lingue.decimali(l[1]))).join(', '))}${(c.temi || []).map((x, i) => o(T('Tema dei {0}', rossi(i)), temi(c, i))).join('')}${(c.parole || []).map((x, i) => o(T('Parole dei {0}', rossi(i)), parole(c, i).join(', '))).join('')}${o(T('Per il presentatore'), c.dom ? tt(c, 'dom') + ' ' + T('Soluzione: {0}', tt(c, 'ris')) : c.nota)}</div>`] },
  aggiungi() { return [T('Sfide originali'), `<div class="card">${st.m.mancanti.map(c => `<button class="it" data-f="oPrendi" data-x="${c.id}"><span><b>${E(tt(c, 'nome'))}</b>${tipo(c)}</span><em>+</em></button>`).join('') || `<p>${T('Nel mazzo ci sono già tutte.')}</p>`}</div>`] },
  vetrina() { const l = st.lista; return [T('Mazzi pubblicati'), !online ? `<div class="card"><p>${T('In questa versione di prova i mazzi pubblicati non ci sono.')}</p></div>` : `<div class="card">${l === null ? `<p>${T('Un attimo, li sto cercando.')}</p>` : typeof l === 'string' ? `<p>${l}</p>` : l.length ? `<input type="text" data-c="cerca" value="${E(st.cerca)}" maxlength="40" placeholder="${E(T('Cerca per nome o autore'))}" aria-label="${E(T('Cerca per nome o autore'))}" autocomplete="off"><div id="elenco">${trovati()}</div>` : `<p>${T('Non ne ha ancora pubblicati nessuno.')}</p>`}</div>`] },
  carta() { const c = st.c, sp = c.sp, tutti = c.f === 'meta' || c.f === 'mf', sn = [[0, T('No')], [1, T('Sì')]], ha = k => c.bets.includes(k), sulConto = ha('conta') && !ha('chi');
    const linee = k => c[k].map((l, i) => `<div class="lin" ${k === 'detti' ? 'style="flex-wrap:wrap;justify-content:flex-end"' : ''}>${k === 'conte' ? `<span>${T('Almeno')}</span>` : ''}<input type="text" data-c="${k} ${i} 0" value="${E(l[0])}" maxlength="${k === 'conte' ? 3 : 60}" ${k === 'conte' ? 'inputmode="numeric" style="width:70px;flex:none"' : `style="flex:1 1 100%" placeholder="${E(T('Es. Cade qualcuno'))}"`} aria-label="${E(k === 'conte' ? T('Numero da raggiungere') : T('Frase su cui scommettere'))}"><span>×</span><input type="text" data-c="${k} ${i} 1" value="${E(virgola(l[1]))}" maxlength="5" inputmode="decimal" aria-label="${E(T('Quota di partenza'))}" style="width:76px;flex:none">${c[k].length > 1 ? `<button class="via" data-f="oViaLinea" data-x="${k} ${i}" aria-label="${E(T('Togli questa scommessa'))}">✕</button>` : ''}</div>`).join('') + (c[k].length < 4 ? btn('oLinea', T('Aggiungi una scommessa'), 'q', k) : '');
    const chi = () => { const q = c.q || Array(M.squadreDi(c.f)).fill(M.squadreDi(c.f)); return c.f === 'mf' ? `<div class="two">${campo('q 0', T('Quota maschi'), virgola(q[0]), 5, '', 'inputmode="decimal"')}${campo('q 1', T('Quota femmine'), virgola(q[1]), 5, '', 'inputmode="decimal"')}</div>` : campo('q', T('Quota di partenza'), virgola(q[0]), 5, T('Uguale per tutti, perché chi gioca lo sorteggia l\'app.'), 'inputmode="decimal"') };
    return [st.i < 0 ? T('Nuova sfida') : T('Modifica sfida'), `<div class="card col largo">${campo('nome', T('Titolo'), c.nome, 50)}${area('testo', T('Come si gioca'), c.testo, 600)}
      <div><b>${T('Chi gioca')}</b>${sp && sp !== 'indovinello' ? `<p>${T(M.FORMATI[c.f])}. ${T('Questa sfida funziona solo così.')}</p>` : scelte('f', ['1v1', '2v2', '3v3', '4v4', '3', '4', '5', '6', 'meta', 'mf'].map(f => [f, T(M.FORMATI[f])]), c.f)}</div>
      ${sp ? '' : `<div><b>${T('Serve un presentatore?')}</b>${scelte('pres', sn, c.pres ? 1 : 0)}</div>`}${c.pres && !sp ? area('nota', T('Appunto per il presentatore'), c.nota || '', 400, T('Lo vede solo lui: domande, risposte, quello che serve.')) : ''}
      ${tutti ? '' : `<div><b>${T('I posti vanno all\'asta?')}</b>${scelte('asta', sn, c.asta ? 1 : 0)}</div>`}
      ${sp ? '' : `<div><b>${T('Chi decide il risultato')}</b>${tutti ? `<p>${T('Giocano tutti, quindi non resta un pubblico che vota. Il Boss segna chi vince.')}</p>` : scelte('t', [['S', T('Vota il pubblico')], ['O', T('Si vede da sé')]], c.t)}</div>`}
      ${c.t === 'O' && !sp ? `<div><b>${T('Su cosa si scommette')}</b><p class="sm">${T('Puoi sceglierne più di una.')}</p><div class="chips due">${[['chi', T('Su chi vince')], ['conta', T('Su un numero')], ['linee', T('Su frasi tue')], ['no', T('Niente scommesse')]].map(([k, t]) => `<button data-f="oBet" data-x="${k}" aria-pressed="${k === 'no' ? !c.bets.length : ha(k)}">${t}</button>`).join('')}</div></div>
        ${tutti && c.bets.length ? `<p class="sm">${T('Qui giocano tutti, quindi ognuno può puntare solo su chi vince, e solo sulla propria squadra.')}</p>` : ''}
        ${ha('chi') ? `<div class="box col"><h3>${T('Su chi vince')}</h3>${chi()}</div>` : ''}
        ${ha('conta') ? `<div class="box col"><h3>${T('Su un numero')}</h3><p>${sulConto ? T('Il Boss conta sul telefono. Se si arriva al traguardo vincono tutti quelli che giocano, altrimenti perdono tutti.') : T('Il Boss conta sul telefono e segna chi vince.')}</p>${campo('unita', T('Cosa si conta'), c.unita, 20, T('Al plurale, per esempio domande.'))}${sulConto ? campo('soglia', T('Traguardo per vincere'), c.soglia, 3, '', 'inputmode="numeric"') : ''}<b>${T('Scommesse e quote di partenza')}</b>${linee('conte')}</div>` : ''}
        ${ha('linee') ? `<div class="box col"><h3>${T('Su frasi tue')}</h3><p>${T('Il Boss segna quali frasi si sono avverate.')}</p><b>${T('Scommesse e quote di partenza')}</b>${linee('detti')}</div>` : ''}
        ${c.bets.length ? `<p class="sm">${T('Le quote poi si muovono da sole con le puntate.')}</p>` : ''}` : ''}
      ${sp === 'peppa' ? '' : `<div><b>${T('Come si beve')}</b>${scelte('bevi', [[0, T('3 sorsi in palio')], [2, T('Chi perde ne beve 3')], [1, T('Si beve giocando')]], c.bevi || 0)}</div>`}
      ${c.parole ? [0, 1].map(i => campo('parole ' + i, T('Parole dei {0}', rossi(i)), c.parole[i].join(', '), 320, i ? '' : T('Separale con una virgola.'))).join('') : ''}${c.temi ? [0, 1].map(i => campo('temi ' + i, T('Tema dei {0}', rossi(i)), c.temi[i], 200)).join('') : ''}${sp === 'indovinello' ? area('dom', T('Indovinello'), c.dom, 400) + campo('ris', T('Soluzione'), c.ris, 100) : ''}
      ${btn('oSalva', T('Salva la sfida'))}${btn('oIndietro', T('Lascia stare'), 'q')}</div>`] }
};
const sopraDi = { mazzi: '', mazzo: 'mazzi', vetrina: 'mazzi', carta: 'mazzo', leggi: 'mazzo', aggiungi: 'mazzo' };
function disegna(su) { const [t, h] = pagine[st.p](), y = $('main').scrollTop; $('main').dataset.k = 'off'; $('nav').innerHTML = $('boss').innerHTML = '';
  $('top').innerHTML = `<button class="b q" data-f="oIndietro" style="width:auto;min-height:44px;padding:4px 14px">${T('Indietro')}</button><b>${t}</b>`; $('main').innerHTML = h; $('main').scrollTop = su ? 0 : y }
function vai(p) { st.p = p; st.sic = 0; if (!p) { $('main').dataset.k = ''; $('top').innerHTML = ''; esci(); $('main').scrollTop = 0 } else disegna(1) }
function apriMazzo(m, mio, pub = '') { Object.assign(st, { m, mio, pub, tolta: null, voce: null }); vai('mazzo');
  // di un mio mazzo pubblicato chiede le stelle. Se non c'è più, qui resta come un mazzo qualunque
  const x = mio && online && vetrina.copiaDi(m.id); if (x) vetrina.voce(x.id).then(v => { if (!v) vetrina.dimentica(x.id); if (st.m === m) { st.voce = v; if (st.p === 'mazzo') disegna() } }).catch(e => console.error(e)) }
const salva = () => archivio.salva(st.m);
async function prova(f, male) { try { return await f() } catch (e) { if (e.gioco) toast(T(e.message, ...(e.v || [])), 1); else { console.error(e); if (male) toast(male, 1) } } }
// l'editor lavora su una copia: finché non salvi, il mazzo non cambia
const bozza = c => { const x = JSON.parse(JSON.stringify({ nome: '', testo: '', f: '1v1', t: 'S', conte: [], detti: [], ...c })); if (x.t === 'S' || !x.bets) x.bets = ['chi'];
  // una sfida originale si modifica partendo dal testo nella lingua di chi scrive
  if (c.orig) { for (const k of ['nome', 'testo', 'unita', 'dom', 'ris']) if (x[k]) x[k] = T(x[k]); for (const k of ['parole', 'temi']) if (x[k]) x[k] = x[k].map((_, i) => k === 'temi' ? temi(c, i) : parole(c, i)); delete x.orig } return x };
// chi sceglie un tipo di scommessa trova già una riga pronta
function sistema(c) { if (c.f === 'meta' || c.f === 'mf') { c.t = 'O'; c.asta = 0 }
  if (c.bets.includes('conta')) { c.unita = c.unita || T('punti'); c.soglia = c.soglia || 5; if (!c.conte.length) c.conte = [[5, 2]] }
  if (c.bets.includes('linee') && !c.detti.length) c.detti = [['', 2]] }
const azioni = {
  oMazzi: () => vai('mazzi'),
  oIndietro: () => { if (st.p === 'mazzo' && st.pub) { st.pub = ''; return azioni.oVetrina() } vai(sopraDi[st.p]) },
  oMazzo: id => { const m = archivio.prendi(id); apriMazzo(m, !m.fisso) },
  oNuovo: () => { const m = new Mazzo({ nome: T('Il mio mazzo') }); archivio.salva(m); apriMazzo(m, true) },
  oCopia: () => { const m = st.m.copia(T('Copia di {0}', nomeM(st.m))); archivio.salva(m); apriMazzo(m, true); toast(T('Copia salvata, ora puoi modificarla')) },
  oUsa: () => {
    // un mazzo della vetrina prima si salva qui, a meno che ce ne sia già uno uguale
    if (st.pub) { const f = m => JSON.stringify([m.nome, m.carte]), gia = archivio.tutti().find(m => f(m) === f(st.m)); if (gia) st.m = gia; else archivio.salva(st.m) }
    mem.set('mazzo', st.m.id); toast(T('Giochi con {0}', nomeM(st.m))); vai('') },
  oSfida: i => { const c = st.m.sfide[i]; st.i = +i; if (!st.mio) { st.c = c; return vai('leggi') } st.c = bozza(c); vai('carta') },
  oCrea: () => { st.i = -1; st.c = bozza({}); vai('carta') },
  oTogli: i => { const c = st.m.sfide[i]; st.tolta = { i: +i, nome: tt(c, 'nome'), carta: st.m.togli(+i) }; salva(); disegna() },
  oRimetti: () => { st.m.rimetti(st.tolta.i, st.tolta.carta); st.tolta = null; salva(); disegna() },
  oAggiungi: () => vai('aggiungi'),
  oPrendi: i => prova(() => { st.m.aggiungi(+i); salva(); disegna() }),
  oSet: x => { const [k, v] = x.split(' '), c = st.c; c[k] = ['pres', 'asta', 'bevi'].includes(k) ? +v : v; if (k === 'f') { delete c.q; if (c.f === '1v1' || /^\d$/.test(c.f)) delete c.temi } sistema(c); disegna() },
  oBet: k => { const c = st.c; c.bets = k === 'no' ? [] : c.bets.includes(k) ? c.bets.filter(x => x !== k) : ['chi', 'conta', 'linee'].filter(x => x === k || c.bets.includes(x)); sistema(c); disegna() },
  oLinea: k => { st.c[k].push([k === 'conte' ? 8 : '', 3]); disegna() }, oViaLinea: x => { const [k, i] = x.split(' '); st.c[k].splice(+i, 1); disegna() },
  oSalva: () => prova(() => { const c = st.c; if (c.t === 'O' && c.bets.includes('linee') && !c.detti.some(l => String(l[0]).trim())) { toast(T('Scrivi almeno una frase su cui scommettere.'), 1); return }
    if (c.sp && c.parole && c.parole.some(l => !l.some(w => w.trim()))) { toast(T('Servono parole per tutte e due le squadre.'), 1); return }
    if (st.i < 0) st.m.aggiungi(c); else st.m.modifica(st.i, c); st.tolta = null; salva(); toast(T('Sfida salvata')); vai('mazzo') }),
  oElimina: () => { if (st.sic !== 2) { st.sic = 2; return disegna() } archivio.elimina(st.m.id); toast(T('Mazzo eliminato')); vai('mazzi') },
  oPubblica: () => { const n = autore(); if (!online) return toast(T('Nella versione di prova non si può pubblicare.'), 1); if (!st.m.carte.length) return toast(T('Il mazzo è vuoto.'), 1); if (st.sic !== 1) { st.sic = 1; return disegna() } st.sic = 0; disegna();
    return prova(async () => { const id = await vetrina.pubblica(st.m, n); try { await navigator.clipboard.writeText(link('#m-' + id)); toast(T('Pubblicato. Ho copiato il link da mandare.')) } catch { toast(T('Mazzo pubblicato')) } if (st.p === 'mazzo') { st.voce = { stelle: 0 }; disegna() } }, T('Non riesco a pubblicarlo, riprova più tardi.')) },
  oLink: async id => { const l = link('#m-' + id); try { await navigator.clipboard.writeText(l); toast(T('Link copiato')) } catch { toast(l) } },
  oAggiorna: () => { if (st.vota) return; st.vota = 1; const m = st.m; return prova(async () => { try { await vetrina.aggiorna(m, autore()); toast(T('Mazzo pubblicato aggiornato')) } finally { if (st.p === 'mazzo' && st.m === m) disegna() } }, T('Non ci riesco, riprova più tardi.')).finally(() => { st.vota = 0 }) },
  oRitira: id => { if (st.sic !== 3) { st.sic = 3; return disegna() } st.sic = 0; disegna();
    return prova(async () => { await vetrina.togli(id); toast(T('Mazzo tolto dai pubblicati')); if (st.pub === id) { st.pub = ''; azioni.oVetrina() } else if (st.p === 'mazzo') { st.voce = null; disegna() } }, T('Non ci riesco, riprova più tardi.')) },
  oStella: () => { const id = st.pub; if (st.vota) return; st.vota = 1; return prova(async () => { const s = await vetrina.stella(id); if (st.pub === id && st.voce) { st.voce.stelle = s; disegna() } }, T('Non ci riesco, riprova più tardi.')).finally(() => { st.vota = 0 }) },
  oVetrina: async () => { st.lista = null; vai('vetrina'); if (!online) return; try { st.lista = await vetrina.elenco() } catch (e) { console.error(e); st.lista = T('Non riesco a caricarli, riprova più tardi.') } if (st.p === 'vetrina') disegna() },
  oApri: id => prova(async () => { const [m, v] = await Promise.all([vetrina.scarica(id), vetrina.voce(id)]); apriMazzo(m, false, id); st.voce = v; disegna() }, T('Non riesco ad aprire questo mazzo.')),
  oScarica: () => { archivio.salva(st.m); toast(T('Mazzo salvato su questo telefono')); apriMazzo(st.m, true) }
};
// ciò che si scrive nei campi finisce subito nella bozza
document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.c; if (!k || !st.p) return; const v = e.target.value, [a, i, j] = k.split(' '), c = st.c;
  if (a === 'nomeMazzo') { st.m.rinomina(v); salva() } else if (a === 'cerca') { st.cerca = v; $('elenco').innerHTML = trovati() } else if (a === 'conte' || a === 'detti') c[a][i][j] = j === '1' ? numero(v) || 2 : a === 'conte' ? numero(v) || 1 : v;
  else if (a === 'q') { const n = M.squadreDi(c.f), x = numero(v) || 2; c.q = c.q || Array(n).fill(2); if (i === undefined) c.q = Array(n).fill(x); else c.q[i] = x }
  else if (a === 'parole') c.parole[i] = v.split(','); else if (a === 'temi') c.temi[i] = v; else c[a] = a === 'soglia' ? numero(v) || 1 : v });
return { azioni, scelto, aperta: () => !!st.p, disegna, chiudi: () => { st.p = '' }, riquadro: () => { const m = scelto(); return `<div class="card col"><h2>${T('Mazzi di sfide')}</h2><p>${T('Mazzo: {0}, {1}.', `<b>${E(nomeM(m))}</b>`, { n: 'sfida', x: m.carte.length })}</p>${btn('oMazzi', T('Guarda, modifica o crea un mazzo'))}</div>` } };
};
