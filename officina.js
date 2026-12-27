/* Caposbronzo: le schermate dei mazzi, prima di entrare in una stanza.
   Leggono e cambiano un Mazzo, non sanno come viene salvato o pubblicato. */
window.Officina = function ({ $, E, btn, toast, mem, online, collega, esci, link, autore }) {
const M = Motore, { Mazzo, Archivio, Vetrina } = Mazzi, archivio = new Archivio(mem), vetrina = new Vetrina(collega);
// p: pagina aperta. m: mazzo aperto. mio: si può modificare. i, c: sfida nell'editor. tolta: ultima sfida tolta
const st = { p: '', m: null, mio: false, i: -1, c: null, tolta: null, sic: 0, lista: null, pub: '' };
const scelto = () => archivio.prendi(mem.get('mazzo'));
const quante = n => N('sfida', n);
// tt: testo di una sfida, tradotto se è originale. nomeM: idem per il nome del mazzo originale
const tt = (c, k) => c.orig ? T(c[k]) : c[k], nomeM = m => m.fisso ? T(m.nome) : m.nome, rossi = i => T(['Rossi', 'Bianchi'][i]);
const parole = (c, i) => c.orig ? c.parole[i].map(w => T(w)) : c.parole[i], temi = (c, i) => c.orig ? T(c.temi[i]) : c.temi[i];
const scelte = (k, l, v) => `<div class="chips due">${l.map(([x, t]) => `<button data-f="oSet" data-x="${k} ${x}" aria-pressed="${String(v) === String(x)}">${t}</button>`).join('')}</div>`;
const campo = (k, t, v, n, sotto = '', modo = '') => `<div><label for="c-${k}"><b>${t}</b></label>${sotto ? `<p class="sm">${sotto}</p>` : ''}<input type="text" id="c-${k}" data-c="${k}" maxlength="${n}" value="${E(v)}" autocomplete="off" ${modo}></div>`;
const area = (k, t, v, n, sotto = '') => `<div><label for="c-${k}"><b>${t}</b></label>${sotto ? `<p class="sm">${sotto}</p>` : ''}<textarea id="c-${k}" data-c="${k}" maxlength="${n}" rows="4">${E(v)}</textarea></div>`;
const virgola = x => ['en', 'ja'].includes(Lingue.attuale) ? String(x) : String(x).replace('.', ','), numero = x => parseFloat(String(x).replace(',', '.'));
const tipo = c => [T(M.FORMATI[c.f]), c.t === 'S' ? T('vota il pubblico') : c.bet === 'no' ? '' : T('si scommette'), c.pres ? T('presentatore') : '', c.asta ? T('asta') : ''].filter(Boolean).join(', ');

const pagine = {
  mazzi() { const s = scelto(), riga = m => `<button class="it" data-f="oMazzo" data-x="${m.id}"><span><b>${E(nomeM(m))}</b>${quante(m.carte.length)}</span>${m.id === s.id ? `<span class="tag" style="flex:none">${T('In uso')}</span>` : ''}</button>`;
    return [T('Mazzi di sfide'), `<div class="card">${riga(Mazzo.originale())}${archivio.tutti().map(riga).join('')}</div>${btn('oNuovo', T('Crea un mazzo vuoto'))}<br>${btn('oVetrina', T('Mazzi pubblicati'), 'q')}<p style="margin-top:14px" class="chiaro">${T('I tuoi mazzi restano salvati su questo telefono.')}</p>`] },
  mazzo() { const m = st.m, inUso = scelto().id === m.id;
    const riga = c => `<div class="rig"><button class="it" data-f="oSfida" data-x="${c.id}"><span><b>${E(tt(c, 'nome'))}</b>${tipo(c)}</span></button>${st.mio ? `<button class="via" data-f="oTogli" data-x="${c.id}" aria-label="${E(T('Togli {0}', tt(c, 'nome')))}">✕</button>` : ''}</div>`;
    const sopra = st.pub ? btn('oScarica', T('Scarica questo mazzo')) : m.fisso ? btn('oUsa', inUso ? T('È il mazzo in uso') : T('Gioca con questo mazzo'), '', '', inUso) + btn('oCopia', T('Fai una copia da modificare'), 'q')
      : btn('oUsa', inUso ? T('È il mazzo in uso') : T('Gioca con questo mazzo'), '', '', inUso || !m.carte.length);
    return [st.pub ? T('Anteprima') : T('Mazzo'), `<div class="card col">${st.mio ? campo('nomeMazzo', T('Nome del mazzo'), m.nome, 30) : `<h2>${E(nomeM(m))}</h2>`}<p>${quante(m.carte.length)}${m.autore ? ', ' + T('di {0}', E(m.autore)) : ''}</p>${sopra}</div>
      ${st.mio ? `<div class="two" style="margin-bottom:16px">${btn('oCrea', T('Crea una sfida'))}${btn('oAggiungi', T('Prendi dalle originali'), 'q')}</div>` : ''}
      ${st.tolta ? `<div style="margin-bottom:16px">${btn('oRimetti', T('Rimetti "{0}"', E(st.tolta.nome)), 'w')}</div>` : ''}
      <div class="card">${m.sfide.map(riga).join('') || `<p>${T('Il mazzo è vuoto.')}</p>`}</div>
      ${st.mio ? `<div class="col">${btn('oPubblica', st.sic === 1 ? T('Tocca ancora per pubblicarlo') : T('Pubblica il mazzo'), 'q')}${st.sic === 1 ? `<p class="chiaro">${autore() ? T('Lo vedranno tutti, con la firma {0}. Dopo non potrai più cambiarlo o toglierlo.', E(autore())) : T('Lo vedranno tutti. Dopo non potrai più cambiarlo o toglierlo.')}</p>` : ''}${btn('oElimina', st.sic === 2 ? T('Tocca ancora per eliminarlo') : T('Elimina il mazzo'), 'r')}</div>` : ''}`] },
  leggi() { const c = st.c, o = (t, v) => v ? `<div class="box"><p class="sm">${t}</p><p>${E(v)}</p></div>` : '';
    return [T('Sfida'), `<div class="card col"><p class="sm">${tipo(c)}</p><h2>${E(tt(c, 'nome'))}</h2>${tt(c, 'testo').split('\n').map(x => `<p style="font-size:18px">${E(x)}</p>`).join('')}
      ${c.linee ? o(T('Scommesse'), c.linee.map(l => T('{0} a {1}', c.bet === 'conta' ? T('Almeno {0} {1}', l[0], tt(c, 'unita')) : l[0], Lingue.decimali(l[1]))).join(', ')) : ''}${(c.temi || []).map((x, i) => o(T('Tema dei {0}', rossi(i)), temi(c, i))).join('')}${(c.parole || []).map((x, i) => o(T('Parole dei {0}', rossi(i)), parole(c, i).join(', '))).join('')}${o(T('Per il presentatore'), c.dom ? tt(c, 'dom') + ' ' + T('Soluzione: {0}', tt(c, 'ris')) : c.nota)}</div>`] },
  aggiungi() { return [T('Sfide originali'), `<div class="card">${st.m.mancanti.map(c => `<button class="it" data-f="oPrendi" data-x="${c.id}"><span><b>${E(tt(c, 'nome'))}</b>${tipo(c)}</span><em>+</em></button>`).join('') || `<p>${T('Nel mazzo ci sono già tutte.')}</p>`}</div>`] },
  vetrina() { const l = st.lista; return [T('Mazzi pubblicati'), !online ? `<div class="card"><p>${T('In questa versione di prova i mazzi pubblicati non ci sono.')}</p></div>` : `<div class="card">${l === null ? `<p>${T('Un attimo, li sto cercando.')}</p>` : typeof l === 'string' ? `<p>${l}</p>` : l.map(x => `<button class="it" data-f="oApri" data-x="${E(x.id)}"><span><b>${E(x.nome)}</b>${quante(x.quante)}${x.autore ? ', ' + T('di {0}', E(x.autore)) : ''}</span></button>`).join('') || `<p>${T('Non ne ha ancora pubblicati nessuno.')}</p>`}</div>`] },
  carta() { const c = st.c, sp = c.sp, tutti = c.f === 'meta' || c.f === 'mf', sn = [[0, T('No')], [1, T('Sì')]];
    const linee = () => c.linee.map((l, i) => `<div class="lin">${c.bet === 'conta' ? `<span>${T('Almeno')}</span>` : ''}<input type="text" data-c="linea ${i} 0" value="${E(l[0])}" maxlength="${c.bet === 'conta' ? 3 : 60}" ${c.bet === 'conta' ? 'inputmode="numeric" style="width:70px;flex:none"' : `placeholder="${E(T('Es. Cade qualcuno'))}"`} aria-label="${E(c.bet === 'conta' ? T('Numero da raggiungere') : T('Frase su cui scommettere'))}"><span>×</span><input type="text" data-c="linea ${i} 1" value="${E(virgola(l[1]))}" maxlength="5" inputmode="decimal" aria-label="${E(T('Quota di partenza'))}" style="width:76px;flex:none">${c.linee.length > 1 ? `<button class="via" data-f="oViaLinea" data-x="${i}" aria-label="${E(T('Togli questa scommessa'))}">✕</button>` : ''}</div>`).join('') + (c.linee.length < 4 ? btn('oLinea', T('Aggiungi una scommessa'), 'q') : '');
    const chi = () => { const q = c.q || Array(M.squadreDi(c.f)).fill(M.squadreDi(c.f)); return c.f === 'mf' ? `<div class="two">${campo('q 0', T('Quota maschi'), virgola(q[0]), 5, '', 'inputmode="decimal"')}${campo('q 1', T('Quota femmine'), virgola(q[1]), 5, '', 'inputmode="decimal"')}</div>` : campo('q', T('Quota di partenza'), virgola(q[0]), 5, T('Uguale per tutti, perché chi gioca lo sorteggia l\'app.'), 'inputmode="decimal"') };
    return [st.i < 0 ? T('Nuova sfida') : T('Modifica sfida'), `<div class="card col largo">${campo('nome', T('Titolo'), c.nome, 50)}${area('testo', T('Come si gioca'), c.testo, 600)}
      <div><b>${T('Chi gioca')}</b>${sp && sp !== 'indovinello' ? `<p>${T(M.FORMATI[c.f])}. ${T('Questa sfida funziona solo così.')}</p>` : scelte('f', ['1v1', '2v2', '3v3', '4v4', '3', '4', '5', '6', 'meta', 'mf'].map(f => [f, T(M.FORMATI[f])]), c.f)}</div>
      ${sp ? '' : `<div><b>${T('Serve un presentatore?')}</b>${scelte('pres', sn, c.pres ? 1 : 0)}</div>`}${c.pres && !sp ? area('nota', T('Appunto per il presentatore'), c.nota || '', 400, T('Lo vede solo lui: domande, risposte, quello che serve.')) : ''}
      ${tutti ? '' : `<div><b>${T('I posti vanno all\'asta?')}</b>${scelte('asta', sn, c.asta ? 1 : 0)}</div>`}
      ${sp ? '' : `<div><b>${T('Chi decide il risultato')}</b>${tutti ? `<p>${T('Giocano tutti, quindi non resta un pubblico che vota. Il Boss segna chi vince.')}</p>` : scelte('t', [['S', T('Vota il pubblico')], ['O', T('Si vede da sé')]], c.t)}</div>`}
      ${c.t === 'O' && !sp ? `<div><b>${T('Su cosa si scommette')}</b>${scelte('bet', [['chi', T('Su chi vince')], ['conta', T('Su un numero')], ['linee', T('Su frasi tue')], ['no', T('Niente scommesse')]], c.bet)}</div>
        ${c.bet === 'chi' ? chi() : ''}${c.bet === 'conta' ? `<p>${T('Il Boss conta sul telefono. Se si arriva al traguardo vincono tutti quelli che giocano, altrimenti perdono tutti.')}</p>${campo('unita', T('Cosa si conta'), c.unita, 20, T('Al plurale, per esempio domande.'))}${campo('soglia', T('Traguardo per vincere'), c.soglia, 3, '', 'inputmode="numeric"')}<b>${T('Scommesse e quote di partenza')}</b>${linee()}` : ''}
        ${c.bet === 'linee' ? `<p>${T('Il Boss segna chi vince e quali frasi si sono avverate.')}</p><b>${T('Scommesse e quote di partenza')}</b>${linee()}` : ''}${c.bet === 'no' ? '' : `<p class="sm">${T('Le quote poi si muovono da sole con le puntate.')}</p>`}` : ''}
      ${sp === 'peppa' ? '' : `<div><b>${T('Come si beve')}</b>${scelte('bevi', [[0, T('3 sorsi in palio')], [2, T('Chi perde ne beve 3')], [1, T('Si beve giocando')]], c.bevi || 0)}</div>`}
      ${c.parole ? [0, 1].map(i => campo('parole ' + i, T('Parole dei {0}', rossi(i)), c.parole[i].join(', '), 320, i ? '' : T('Separale con una virgola.'))).join('') : ''}${c.temi ? [0, 1].map(i => campo('temi ' + i, T('Tema dei {0}', rossi(i)), c.temi[i], 200)).join('') : ''}${sp === 'indovinello' ? area('dom', T('Indovinello'), c.dom, 400) + campo('ris', T('Soluzione'), c.ris, 100) : ''}
      ${btn('oSalva', T('Salva la sfida'))}${btn('oIndietro', T('Lascia stare'), 'q')}</div>`] }
};
const sopraDi = { mazzi: '', mazzo: 'mazzi', vetrina: 'mazzi', carta: 'mazzo', leggi: 'mazzo', aggiungi: 'mazzo' };
function disegna(su) { const [t, h] = pagine[st.p](), y = $('main').scrollTop; $('main').dataset.k = 'off'; $('nav').innerHTML = $('boss').innerHTML = '';
  $('top').innerHTML = `<button class="b q" data-f="oIndietro" style="width:auto;min-height:44px;padding:4px 14px">${T('Indietro')}</button><b>${t}</b>`; $('main').innerHTML = h; $('main').scrollTop = su ? 0 : y }
function vai(p) { st.p = p; st.sic = 0; if (!p) { $('main').dataset.k = ''; $('top').innerHTML = ''; esci(); $('main').scrollTop = 0 } else disegna(1) }
function apriMazzo(m, mio, pub = '') { Object.assign(st, { m, mio, pub, tolta: null }); vai('mazzo') }
const salva = () => archivio.salva(st.m);
async function prova(f, male) { try { return await f() } catch (e) { if (e.gioco) toast(T(e.message, ...(e.v || [])), 1); else { console.error(e); if (male) toast(male, 1) } } }
// l'editor lavora su una copia: finché non salvi, il mazzo non cambia
const bozza = c => { const x = JSON.parse(JSON.stringify({ nome: '', testo: '', f: '1v1', t: 'S', bet: 'chi', ...c })); if (!x.linee) x.linee = null;
  // una sfida originale si modifica partendo dal testo nella lingua di chi scrive
  if (c.orig) { for (const k of ['nome', 'testo', 'unita', 'dom', 'ris']) if (x[k]) x[k] = T(x[k]); for (const k of ['parole', 'temi']) if (x[k]) x[k] = x[k].map((_, i) => k === 'temi' ? temi(c, i) : parole(c, i)); delete x.orig } return x };
// chi sceglie un tipo di scommessa trova già una riga pronta
function sistema(c) { if (c.f === 'meta' || c.f === 'mf') { c.t = 'O'; c.asta = 0 } if (c.t === 'O' && c.bet === 'no' && !c._no) c.bet = 'chi';
  if (c.bet === 'conta') { c.unita = c.unita || T('punti'); c.soglia = c.soglia || 5; if (!c.linee || isNaN(numero(c.linee[0][0]))) c.linee = [[5, 2]] }
  if (c.bet === 'linee' && (!c.linee || c.linee.every(l => typeof l[0] === 'number'))) c.linee = [['', 2]] }
const azioni = {
  oMazzi: () => vai('mazzi'),
  oIndietro: () => { if (st.p === 'mazzo' && st.pub) { st.pub = ''; return azioni.oVetrina() } vai(sopraDi[st.p]) },
  oMazzo: id => { const m = archivio.prendi(id); apriMazzo(m, !m.fisso) },
  oNuovo: () => { const m = new Mazzo({ nome: T('Il mio mazzo') }); archivio.salva(m); apriMazzo(m, true) },
  oCopia: () => { const m = st.m.copia(T('Copia di {0}', nomeM(st.m))); archivio.salva(m); apriMazzo(m, true); toast(T('Copia salvata, ora puoi modificarla')) },
  oUsa: () => { mem.set('mazzo', st.m.id); toast(T('Giochi con {0}', nomeM(st.m))); vai('') },
  oSfida: i => { const c = st.m.sfide[i]; st.i = +i; if (!st.mio) { st.c = c; return vai('leggi') } st.c = bozza(c); st.c._no = c.bet === 'no'; vai('carta') },
  oCrea: () => { st.i = -1; st.c = bozza({}); vai('carta') },
  oTogli: i => { const c = st.m.sfide[i]; st.tolta = { i: +i, nome: tt(c, 'nome'), carta: st.m.togli(+i) }; salva(); disegna() },
  oRimetti: () => { st.m.rimetti(st.tolta.i, st.tolta.carta); st.tolta = null; salva(); disegna() },
  oAggiungi: () => vai('aggiungi'),
  oPrendi: i => prova(() => { st.m.aggiungi(+i); salva(); disegna() }),
  oSet: x => { const [k, v] = x.split(' '), c = st.c; c[k] = ['pres', 'asta', 'bevi'].includes(k) ? +v : v; if (k === 'bet') c._no = v === 'no'; if (k === 'f') { delete c.q; if (c.f === '1v1' || /^\d$/.test(c.f)) delete c.temi } sistema(c); disegna() },
  oLinea: () => { st.c.linee.push([st.c.bet === 'conta' ? 8 : '', 3]); disegna() }, oViaLinea: i => { st.c.linee.splice(+i, 1); disegna() },
  oSalva: () => prova(() => { const c = st.c; if (c.t === 'O' && c.bet === 'linee' && !c.linee.some(l => String(l[0]).trim())) { toast(T('Scrivi almeno una frase su cui scommettere.'), 1); return }
    if (c.sp && c.parole && c.parole.some(l => !l.some(w => w.trim()))) { toast(T('Servono parole per tutte e due le squadre.'), 1); return }
    if (st.i < 0) st.m.aggiungi(c); else st.m.modifica(st.i, c); st.tolta = null; salva(); toast(T('Sfida salvata')); vai('mazzo') }),
  oElimina: () => { if (st.sic !== 2) { st.sic = 2; return disegna() } archivio.elimina(st.m.id); toast(T('Mazzo eliminato')); vai('mazzi') },
  oPubblica: () => { const n = autore(); if (!online) return toast(T('Nella versione di prova non si può pubblicare.'), 1); if (!st.m.carte.length) return toast(T('Il mazzo è vuoto.'), 1); if (st.sic !== 1) { st.sic = 1; return disegna() } st.sic = 0; disegna();
    return prova(async () => { const id = await vetrina.pubblica(st.m, n); try { await navigator.clipboard.writeText(link('#m-' + id)); toast(T('Pubblicato. Ho copiato il link da mandare.')) } catch { toast(T('Mazzo pubblicato')) } }, T('Non riesco a pubblicarlo, riprova più tardi.')) },
  oVetrina: async () => { st.lista = null; vai('vetrina'); if (!online) return; try { st.lista = await vetrina.elenco() } catch (e) { console.error(e); st.lista = T('Non riesco a caricarli, riprova più tardi.') } if (st.p === 'vetrina') disegna() },
  oApri: id => prova(async () => { const m = await vetrina.scarica(id); apriMazzo(m, false, id) }, T('Non riesco ad aprire questo mazzo.')),
  oScarica: () => { archivio.salva(st.m); toast(T('Mazzo salvato su questo telefono')); apriMazzo(st.m, true) }
};
// ciò che si scrive nei campi finisce subito nella bozza
document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.c; if (!k || !st.p) return; const v = e.target.value, [a, i, j] = k.split(' '), c = st.c;
  if (a === 'nomeMazzo') { st.m.rinomina(v); salva() } else if (a === 'linea') c.linee[i][j] = j === '1' ? numero(v) || 2 : c.bet === 'conta' ? numero(v) || 1 : v;
  else if (a === 'q') { const n = M.squadreDi(c.f), x = numero(v) || 2; c.q = c.q || Array(n).fill(2); if (i === undefined) c.q = Array(n).fill(x); else c.q[i] = x }
  else if (a === 'parole') c.parole[i] = v.split(','); else if (a === 'temi') c.temi[i] = v; else c[a] = a === 'soglia' ? numero(v) || 1 : v });
return { azioni, scelto, aperta: () => !!st.p, disegna, chiudi: () => { st.p = '' }, riquadro: () => { const m = scelto(); return `<div class="card col"><h2>${T('Mazzi di sfide')}</h2><p>${T('Mazzo: {0}, {1}.', `<b>${E(nomeM(m))}</b>`, { n: 'sfida', x: m.carte.length })}</p>${btn('oMazzi', T('Guarda, modifica o crea un mazzo'))}</div>` } };
};
