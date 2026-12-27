/* Caposbronzo: le schermate dei mazzi, prima di entrare in una stanza.
   Leggono e cambiano un Mazzo, non sanno come viene salvato o pubblicato. */
window.Officina = function ({ $, E, btn, toast, mem, online, collega, esci, link, autore }) {
const M = Motore, { Mazzo, Archivio, Vetrina } = Mazzi, archivio = new Archivio(mem), vetrina = new Vetrina(collega);
// p: pagina aperta. m: mazzo aperto. mio: si può modificare. i, c: sfida nell'editor. tolta: ultima sfida tolta
const st = { p: '', m: null, mio: false, i: -1, c: null, tolta: null, sic: 0, lista: null, pub: '' };
const scelto = () => archivio.prendi(mem.get('mazzo'));
const quante = n => n + (n === 1 ? ' sfida' : ' sfide');
const scelte = (k, l, v) => `<div class="chips due">${l.map(([x, t]) => `<button data-f="oSet" data-x="${k} ${x}" aria-pressed="${String(v) === String(x)}">${t}</button>`).join('')}</div>`;
const campo = (k, t, v, n, sotto = '', modo = '') => `<div><label for="c-${k}"><b>${t}</b></label>${sotto ? `<p class="sm">${sotto}</p>` : ''}<input type="text" id="c-${k}" data-c="${k}" maxlength="${n}" value="${E(v)}" autocomplete="off" ${modo}></div>`;
const area = (k, t, v, n, sotto = '') => `<div><label for="c-${k}"><b>${t}</b></label>${sotto ? `<p class="sm">${sotto}</p>` : ''}<textarea id="c-${k}" data-c="${k}" maxlength="${n}" rows="4">${E(v)}</textarea></div>`;
const virgola = x => String(x).replace('.', ','), numero = x => parseFloat(String(x).replace(',', '.'));
const tipo = c => M.FORMATI[c.f] + (c.t === 'S' ? ', vota il pubblico' : c.bet === 'no' ? '' : ', si scommette') + (c.pres ? ', presentatore' : '') + (c.asta ? ', asta' : '');

const pagine = {
  mazzi() { const s = scelto(), riga = m => `<button class="it" data-f="oMazzo" data-x="${m.id}"><span><b>${E(m.nome)}</b>${quante(m.carte.length)}</span>${m.id === s.id ? '<span class="tag" style="flex:none">In uso</span>' : ''}</button>`;
    return ['Mazzi di sfide', `<div class="card">${riga(Mazzo.originale())}${archivio.tutti().map(riga).join('')}</div>${btn('oNuovo', 'Crea un mazzo vuoto')}<br>${btn('oVetrina', 'Mazzi pubblicati', 'q')}<p style="margin-top:14px" class="chiaro">I tuoi mazzi restano salvati su questo telefono.</p>`] },
  mazzo() { const m = st.m, inUso = scelto().id === m.id;
    const riga = c => `<div class="rig"><button class="it" data-f="oSfida" data-x="${c.id}"><span><b>${E(c.nome)}</b>${tipo(c)}</span></button>${st.mio ? `<button class="via" data-f="oTogli" data-x="${c.id}" aria-label="Togli ${E(c.nome)}">✕</button>` : ''}</div>`;
    const sopra = st.pub ? btn('oScarica', 'Scarica questo mazzo') : m.fisso ? btn('oUsa', inUso ? 'È il mazzo in uso' : 'Gioca con questo mazzo', '', '', inUso) + btn('oCopia', 'Fai una copia da modificare', 'q')
      : btn('oUsa', inUso ? 'È il mazzo in uso' : 'Gioca con questo mazzo', '', '', inUso || !m.carte.length);
    return [st.pub ? 'Anteprima' : 'Mazzo', `<div class="card col">${st.mio ? campo('nomeMazzo', 'Nome del mazzo', m.nome, 30) : `<h2>${E(m.nome)}</h2>`}<p>${quante(m.carte.length)}${m.autore ? ', di ' + E(m.autore) : ''}</p>${sopra}</div>
      ${st.mio ? `<div class="two" style="margin-bottom:16px">${btn('oCrea', 'Crea una sfida')}${btn('oAggiungi', 'Prendi dalle originali', 'q')}</div>` : ''}
      ${st.tolta ? `<div style="margin-bottom:16px">${btn('oRimetti', 'Rimetti "' + E(st.tolta.nome) + '"', 'w')}</div>` : ''}
      <div class="card">${m.sfide.map(riga).join('') || '<p>Il mazzo è vuoto.</p>'}</div>
      ${st.mio ? `<div class="col">${btn('oPubblica', st.sic === 1 ? 'Tocca ancora per pubblicarlo' : 'Pubblica il mazzo', 'q')}${st.sic === 1 ? '<p class="chiaro">Lo vedranno tutti' + (autore() ? ', con la firma ' + E(autore()) : '') + '. Dopo non potrai più cambiarlo o toglierlo.</p>' : ''}${btn('oElimina', st.sic === 2 ? 'Tocca ancora per eliminarlo' : 'Elimina il mazzo', 'r')}</div>` : ''}`] },
  leggi() { const c = st.c, o = (t, v) => v ? `<div class="box"><p class="sm">${t}</p><p>${E(v)}</p></div>` : '', due = ['Rossi', 'Bianchi'];
    return ['Sfida', `<div class="card col"><p class="sm">${tipo(c)}</p><h2>${E(c.nome)}</h2>${c.testo.split('\n').map(x => `<p style="font-size:18px">${E(x)}</p>`).join('')}
      ${c.linee ? o('Scommesse', c.linee.map(l => (c.bet === 'conta' ? 'Almeno ' + l[0] + ' ' + c.unita : l[0]) + ' a ' + virgola(l[1].toFixed(2))).join(', ')) : ''}${(c.temi || []).map((x, i) => o('Tema dei ' + due[i], x)).join('')}${(c.parole || []).map((x, i) => o('Parole dei ' + due[i], x.join(', '))).join('')}${o('Per il presentatore', c.dom ? c.dom + ' Soluzione: ' + c.ris : c.nota)}</div>`] },
  aggiungi() { return ['Sfide originali', `<div class="card">${st.m.mancanti.map(c => `<button class="it" data-f="oPrendi" data-x="${c.id}"><span><b>${E(c.nome)}</b>${tipo(c)}</span><em>+</em></button>`).join('') || '<p>Nel mazzo ci sono già tutte.</p>'}</div>`] },
  vetrina() { const l = st.lista; return ['Mazzi pubblicati', !online ? '<div class="card"><p>In questa versione di prova i mazzi pubblicati non ci sono.</p></div>' : `<div class="card">${l === null ? '<p>Un attimo, li sto cercando.</p>' : typeof l === 'string' ? `<p>${l}</p>` : l.map(x => `<button class="it" data-f="oApri" data-x="${E(x.id)}"><span><b>${E(x.nome)}</b>${quante(x.quante)}${x.autore ? ', di ' + E(x.autore) : ''}</span></button>`).join('') || '<p>Non ne ha ancora pubblicati nessuno.</p>'}</div>`] },
  carta() { const c = st.c, sp = c.sp, tutti = c.f === 'meta' || c.f === 'mf', sn = [[0, 'No'], [1, 'Sì']];
    const linee = () => c.linee.map((l, i) => `<div class="lin">${c.bet === 'conta' ? '<span>Almeno</span>' : ''}<input type="text" data-c="linea ${i} 0" value="${E(l[0])}" maxlength="${c.bet === 'conta' ? 3 : 60}" ${c.bet === 'conta' ? 'inputmode="numeric" style="width:70px;flex:none"' : 'placeholder="Es. Cade qualcuno"'} aria-label="${c.bet === 'conta' ? 'Numero da raggiungere' : 'Frase su cui scommettere'}"><span>a</span><input type="text" data-c="linea ${i} 1" value="${E(virgola(l[1]))}" maxlength="5" inputmode="decimal" aria-label="Quota di partenza" style="width:76px;flex:none">${c.linee.length > 1 ? `<button class="via" data-f="oViaLinea" data-x="${i}" aria-label="Togli questa scommessa">✕</button>` : ''}</div>`).join('') + (c.linee.length < 4 ? btn('oLinea', 'Aggiungi una scommessa', 'q') : '');
    const chi = () => { const q = c.q || Array(M.squadreDi(c.f)).fill(M.squadreDi(c.f)); return c.f === 'mf' ? `<div class="two">${campo('q 0', 'Quota maschi', virgola(q[0]), 5, '', 'inputmode="decimal"')}${campo('q 1', 'Quota femmine', virgola(q[1]), 5, '', 'inputmode="decimal"')}</div>` : campo('q', 'Quota di partenza', virgola(q[0]), 5, 'Uguale per tutti, perché chi gioca lo sorteggia l\'app.', 'inputmode="decimal"') };
    return [st.i < 0 ? 'Nuova sfida' : 'Modifica sfida', `<div class="card col largo">${campo('nome', 'Titolo', c.nome, 50)}${area('testo', 'Come si gioca', c.testo, 600)}
      <div><b>Chi gioca</b>${sp && sp !== 'indovinello' ? `<p>${M.FORMATI[c.f]}. Questa sfida funziona solo così.</p>` : scelte('f', ['1v1', '2v2', '3v3', '4v4', '3', '4', '5', '6', 'meta', 'mf'].map(f => [f, M.FORMATI[f]]), c.f)}</div>
      ${sp ? '' : `<div><b>Serve un presentatore?</b>${scelte('pres', sn, c.pres ? 1 : 0)}</div>`}${c.pres && !sp ? area('nota', 'Appunto per il presentatore', c.nota || '', 400, 'Lo vede solo lui: domande, risposte, quello che serve.') : ''}
      ${tutti ? '' : `<div><b>I posti vanno all'asta?</b>${scelte('asta', sn, c.asta ? 1 : 0)}</div>`}
      ${sp ? '' : `<div><b>Chi decide il risultato</b>${tutti ? '<p>Giocano tutti, quindi non resta un pubblico che vota. Il Boss segna chi vince.</p>' : scelte('t', [['S', 'Vota il pubblico'], ['O', 'Si vede da sé']], c.t)}</div>`}
      ${c.t === 'O' && !sp ? `<div><b>Su cosa si scommette</b>${scelte('bet', [['chi', 'Su chi vince'], ['conta', 'Su un numero'], ['linee', 'Su frasi tue'], ['no', 'Niente scommesse']], c.bet)}</div>
        ${c.bet === 'chi' ? chi() : ''}${c.bet === 'conta' ? `<p>Il Boss conta sul telefono. Se si arriva al traguardo vincono tutti quelli che giocano, altrimenti perdono tutti.</p>${campo('unita', 'Cosa si conta', c.unita, 20, 'Al plurale, per esempio domande.')}${campo('soglia', 'Traguardo per vincere', c.soglia, 3, '', 'inputmode="numeric"')}<b>Scommesse e quote di partenza</b>${linee()}` : ''}
        ${c.bet === 'linee' ? `<p>Il Boss segna chi vince e quali frasi si sono avverate.</p><b>Scommesse e quote di partenza</b>${linee()}` : ''}${c.bet === 'no' ? '' : '<p class="sm">Le quote poi si muovono da sole con le puntate.</p>'}` : ''}
      ${sp === 'peppa' ? '' : `<div><b>Come si beve</b>${scelte('bevi', [[0, '3 sorsi in palio'], [2, 'Chi perde ne beve 3'], [1, 'Si beve giocando']], c.bevi || 0)}</div>`}
      ${c.parole ? [0, 1].map(i => campo('parole ' + i, 'Parole dei ' + ['Rossi', 'Bianchi'][i], c.parole[i].join(', '), 320, i ? '' : 'Separale con una virgola.')).join('') : ''}${c.temi ? [0, 1].map(i => campo('temi ' + i, 'Tema dei ' + ['Rossi', 'Bianchi'][i], c.temi[i], 200)).join('') : ''}${sp === 'indovinello' ? area('dom', 'Indovinello', c.dom, 400) + campo('ris', 'Soluzione', c.ris, 100) : ''}
      ${btn('oSalva', 'Salva la sfida')}${btn('oIndietro', 'Lascia stare', 'q')}</div>`] }
};
const sopraDi = { mazzi: '', mazzo: 'mazzi', vetrina: 'mazzi', carta: 'mazzo', leggi: 'mazzo', aggiungi: 'mazzo' };
function disegna(su) { const [t, h] = pagine[st.p](), y = $('main').scrollTop; $('main').dataset.k = 'off'; $('nav').innerHTML = $('boss').innerHTML = '';
  $('top').innerHTML = `<button class="b q" data-f="oIndietro" style="width:auto;min-height:44px;padding:4px 14px">Indietro</button><b>${t}</b>`; $('main').innerHTML = h; $('main').scrollTop = su ? 0 : y }
function vai(p) { st.p = p; st.sic = 0; if (!p) { $('main').dataset.k = ''; $('top').innerHTML = ''; esci(); $('main').scrollTop = 0 } else disegna(1) }
function apriMazzo(m, mio, pub = '') { Object.assign(st, { m, mio, pub, tolta: null }); vai('mazzo') }
const salva = () => archivio.salva(st.m);
async function prova(f, male) { try { return await f() } catch (e) { if (e.gioco) toast(e.message, 1); else { console.error(e); if (male) toast(male, 1) } } }
// l'editor lavora su una copia: finché non salvi, il mazzo non cambia
const bozza = c => { const x = JSON.parse(JSON.stringify({ nome: '', testo: '', f: '1v1', t: 'S', bet: 'chi', ...c })); if (!x.linee) x.linee = null; return x };
// chi sceglie un tipo di scommessa trova già una riga pronta
function sistema(c) { if (c.f === 'meta' || c.f === 'mf') { c.t = 'O'; c.asta = 0 } if (c.t === 'O' && c.bet === 'no' && !c._no) c.bet = 'chi';
  if (c.bet === 'conta') { c.unita = c.unita || 'punti'; c.soglia = c.soglia || 5; if (!c.linee || isNaN(numero(c.linee[0][0]))) c.linee = [[5, 2]] }
  if (c.bet === 'linee' && (!c.linee || c.linee.every(l => typeof l[0] === 'number'))) c.linee = [['', 2]] }
const azioni = {
  oMazzi: () => vai('mazzi'),
  oIndietro: () => { if (st.p === 'mazzo' && st.pub) { st.pub = ''; return azioni.oVetrina() } vai(sopraDi[st.p]) },
  oMazzo: id => { const m = archivio.prendi(id); apriMazzo(m, !m.fisso) },
  oNuovo: () => { const m = new Mazzo({ nome: 'Il mio mazzo' }); archivio.salva(m); apriMazzo(m, true) },
  oCopia: () => { const m = st.m.copia('Copia di ' + st.m.nome); archivio.salva(m); apriMazzo(m, true); toast('Copia salvata, ora puoi modificarla') },
  oUsa: () => { mem.set('mazzo', st.m.id); toast('Giochi con ' + st.m.nome); vai('') },
  oSfida: i => { const c = st.m.sfide[i]; st.i = +i; if (!st.mio) { st.c = c; return vai('leggi') } st.c = bozza(c); st.c._no = c.bet === 'no'; vai('carta') },
  oCrea: () => { st.i = -1; st.c = bozza({}); vai('carta') },
  oTogli: i => { const c = st.m.sfide[i]; st.tolta = { i: +i, nome: c.nome, carta: st.m.togli(+i) }; salva(); disegna() },
  oRimetti: () => { st.m.rimetti(st.tolta.i, st.tolta.carta); st.tolta = null; salva(); disegna() },
  oAggiungi: () => vai('aggiungi'),
  oPrendi: i => prova(() => { st.m.aggiungi(+i); salva(); disegna() }),
  oSet: x => { const [k, v] = x.split(' '), c = st.c; c[k] = ['pres', 'asta', 'bevi'].includes(k) ? +v : v; if (k === 'bet') c._no = v === 'no'; if (k === 'f') { delete c.q; if (c.f === '1v1' || /^\d$/.test(c.f)) delete c.temi } sistema(c); disegna() },
  oLinea: () => { st.c.linee.push([st.c.bet === 'conta' ? 8 : '', 3]); disegna() }, oViaLinea: i => { st.c.linee.splice(+i, 1); disegna() },
  oSalva: () => prova(() => { const c = st.c; if (c.t === 'O' && c.bet === 'linee' && !c.linee.some(l => String(l[0]).trim())) { toast('Scrivi almeno una frase su cui scommettere.', 1); return }
    if (c.sp && c.parole && c.parole.some(l => !l.some(w => w.trim()))) { toast('Servono parole per tutte e due le squadre.', 1); return }
    if (st.i < 0) st.m.aggiungi(c); else st.m.modifica(st.i, c); st.tolta = null; salva(); toast('Sfida salvata'); vai('mazzo') }),
  oElimina: () => { if (st.sic !== 2) { st.sic = 2; return disegna() } archivio.elimina(st.m.id); toast('Mazzo eliminato'); vai('mazzi') },
  oPubblica: () => { const n = autore(); if (!online) return toast('Nella versione di prova non si può pubblicare.', 1); if (!st.m.carte.length) return toast('Il mazzo è vuoto.', 1); if (st.sic !== 1) { st.sic = 1; return disegna() } st.sic = 0; disegna();
    return prova(async () => { const id = await vetrina.pubblica(st.m, n); try { await navigator.clipboard.writeText(link('#m-' + id)); toast('Pubblicato. Ho copiato il link da mandare.') } catch { toast('Mazzo pubblicato') } }, 'Non riesco a pubblicarlo, riprova più tardi.') },
  oVetrina: async () => { st.lista = null; vai('vetrina'); if (!online) return; try { st.lista = await vetrina.elenco() } catch (e) { console.error(e); st.lista = 'Non riesco a caricarli, riprova più tardi.' } if (st.p === 'vetrina') disegna() },
  oApri: id => prova(async () => { const m = await vetrina.scarica(id); apriMazzo(m, false, id) }, 'Non riesco ad aprire questo mazzo.'),
  oScarica: () => { archivio.salva(st.m); toast('Mazzo salvato su questo telefono'); apriMazzo(st.m, true) }
};
// ciò che si scrive nei campi finisce subito nella bozza
document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.c; if (!k || !st.p) return; const v = e.target.value, [a, i, j] = k.split(' '), c = st.c;
  if (a === 'nomeMazzo') { st.m.rinomina(v); salva() } else if (a === 'linea') c.linee[i][j] = j === '1' ? numero(v) || 2 : c.bet === 'conta' ? numero(v) || 1 : v;
  else if (a === 'q') { const n = M.squadreDi(c.f), x = numero(v) || 2; c.q = c.q || Array(n).fill(2); if (i === undefined) c.q = Array(n).fill(x); else c.q[i] = x }
  else if (a === 'parole') c.parole[i] = v.split(','); else if (a === 'temi') c.temi[i] = v; else c[a] = a === 'soglia' ? numero(v) || 1 : v });
return { azioni, scelto, aperta: () => !!st.p, disegna, chiudi: () => { st.p = '' }, riquadro: () => { const m = scelto(); return `<div class="card col"><h2>Mazzi di sfide</h2><p>Giochi con <b>${E(m.nome)}</b>, ${quante(m.carte.length)}.</p>${btn('oMazzi', 'Guarda, modifica o crea un mazzo')}</div>` } };
};
