/* Caposbronzo: i mazzi di sfide. Qui ci sono i dati, le schermate stanno in officina.js.
   Mazzo     un mazzo e ciò che gli si può fare
   Archivio  i mazzi salvati su questo telefono
   Vetrina   i mazzi pubblicati da tutti, su Firebase */
(function (G) {
const M = G.Motore;
const errore = (t, ...v) => { const e = new Error(t); e.gioco = true; e.v = v; return e };
const LIMITE = 1000; // mazzi pubblicati, vedi anche regole-database.json
const segreto = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join('');
const nuovoId = () => Math.random().toString(36).slice(2, 10);

class Mazzo {
  // carte: un numero indica una sfida originale, un oggetto è una sfida scritta o modificata da qualcuno
  constructor({ id = nuovoId(), nome = 'Il mio mazzo', autore = '', carte = [] } = {}) {
    this.id = id; this.autore = String(autore).slice(0, 14); this.carte = (Array.isArray(carte) ? carte : []).map(M.pulisci).filter(c => c !== null).slice(0, M.CARTE); this.rinomina(nome);
  }
  static originale() { return new Mazzo({ id: 'originale', nome: 'Originale', carte: M.MAZZO.map((_, i) => i) }) }
  get fisso() { return this.id === 'originale' }
  get sfide() { return this.carte.map((c, i) => M.completa(typeof c === 'number' ? M.MAZZO[c] : c, i)) }
  // le originali che non sono in questo mazzo
  get mancanti() { return M.MAZZO.filter(c => !this.carte.includes(c.id)) }
  rinomina(nome) { this.nome = String(nome || '').trim().slice(0, 30) || 'Senza nome' }
  aggiungi(carta) { this.prova(this.carte.concat([this.valida(carta)])) }
  modifica(i, carta) { this.prova(this.carte.map((c, j) => j === i ? this.valida(carta) : c)) }
  togli(i) { return this.carte.splice(i, 1)[0] }
  rimetti(i, carta) { this.carte.splice(i, 0, carta) }
  copia(nome) { return new Mazzo({ ...this.dati(), id: nuovoId(), nome: nome || this.nome }) }
  // solo dati semplici: è la forma che si salva, si pubblica e si manda alla stanza
  dati() { return { id: this.id, nome: this.nome, autore: this.autore, carte: this.carte } }
  valida(carta) { const c = M.pulisci(carta); if (c === null) throw errore('Alla sfida manca il titolo.'); return c }
  prova(carte) {
    if (carte.length > M.CARTE) throw errore('Un mazzo può avere al massimo {0} sfide.', M.CARTE);
    if (JSON.stringify(carte).length > M.PESO) throw errore('Il mazzo è troppo pesante, accorcia qualche testo.');
    this.carte = carte;
  }
}

// memoria: qualunque cosa abbia get(chiave) e set(chiave, valore)
class Archivio {
  constructor(memoria) { this.memoria = memoria }
  tutti() { return (this.memoria.get('mazzi') || []).map(d => new Mazzo(d)) }
  prendi(id) { return this.tutti().find(m => m.id === id) || Mazzo.originale() }
  salva(mazzo) { const l = this.tutti(), i = l.findIndex(m => m.id === mazzo.id); if (i < 0) l.push(mazzo); else l[i] = mazzo; this.memoria.set('mazzi', l.map(m => m.dati())) }
  elimina(id) { this.memoria.set('mazzi', this.tutti().filter(m => m.id !== id).map(m => m.dati())) }
}

/* I mazzi pubblicati, senza account. Le regole del database (regole-database.json) controllano ogni passaggio:
   mazzi/ID     il mazzo intero
   vetrina/ID   la voce dell'elenco: n nome, a autore, c sfide, t data, s stelle (manca finché non ne riceve una)
   chiavi/ID    la chiave di chi l'ha pubblicato. Nessuno può leggerla: serve per toglierlo
   prova/ID     la chiave ripetuta da chi aggiorna il proprio mazzo (p), con l'ora (t): vale solo in quel momento. Non si legge
   stelle/ID    chi ha dato la stella, con un codice a caso per ogni telefono e mazzo. Non si legge
   numero       quanti mazzi ci sono (n), l'ultimo aggiunto o tolto (id) e, per togliere un mazzo proprio, la chiave (p)
   collega: funzione che restituisce il database quando è pronto. memoria: come in Archivio. */
class Vetrina {
  constructor(collega, memoria) { this.collega = collega; this.memoria = memoria }
  get miei() { return this.memoria.get('pubblicati') || [] } // {id, chiave, locale}: locale è il mazzo di questo telefono
  mio(id) { return this.miei.find(x => x.id === id) }
  copiaDi(locale) { return this.miei.find(x => x.locale === locale) }
  dimentica(id) { this.memoria.set('pubblicati', this.miei.filter(x => x.id !== id)) }
  voto(id) { return (this.memoria.get('stelle') || {})[id] }
  leggi(k, v) { return { id: k, nome: String(v.n), autore: String(v.a), quante: +v.c || 0, stelle: +v.s || 0, mai: v.s === undefined, t: +v.t || 0 } }
  // l'elenco è leggero, il mazzo intero si scarica solo quando serve. Prima chi ha più stelle, poi i più recenti.
  async elenco() {
    const s = await (await this.collega()).ref('vetrina').once('value'), l = []; s.forEach(x => { l.push(this.leggi(x.key, x.val())) });
    return l.sort((a, b) => b.stelle - a.stelle || b.t - a.t);
  }
  async voce(id) { const s = await (await this.collega()).ref('vetrina/' + id).once('value'); return s.exists() ? this.leggi(id, s.val()) : null }
  async scarica(id) {
    const s = await (await this.collega()).ref('mazzi/' + id).once('value'); if (!s.exists()) throw errore('Questo mazzo non c\'è più.');
    const m = new Mazzo({ ...JSON.parse(s.val()), id: nuovoId() }); if (!m.carte.length) throw errore('Questo mazzo è vuoto.'); return m;
  }
  async pubblica(mazzo, autore) {
    if (!mazzo.carte.length) throw errore('Il mazzo è vuoto.');
    const db = await this.collega(), id = db.ref('vetrina').push().key, chiave = segreto(), d = { nome: mazzo.nome, autore, carte: mazzo.carte };
    const n = await this.riprova(async () => { const n = await this.quanti(db) + 1; await db.ref().update({ ['mazzi/' + id]: JSON.stringify(d), ['chiavi/' + id]: chiave,
      ['vetrina/' + id]: { n: d.nome, a: d.autore, c: d.carte.length, t: G.firebase.database.ServerValue.TIMESTAMP }, numero: { n, id } }); return n });
    this.memoria.set('pubblicati', this.miei.concat([{ id, chiave, locale: mazzo.id }]));
    if (n > LIMITE) try { await this.faiPosto(db, id) } catch (e) { console.error(e) }
    return id;
  }
  // mette online il mazzo com'è adesso, con lo stesso link e le stesse stelle
  async aggiorna(mazzo, autore) {
    if (!mazzo.carte.length) throw errore('Il mazzo è vuoto.');
    const db = await this.collega(), x = this.copiaDi(mazzo.id), v = x && await this.voce(x.id); if (!v) { if (x) this.dimentica(x.id); throw errore('Questo mazzo non c\'è più.') }
    const id = x.id, d = { nome: mazzo.nome, autore: autore || v.autore, carte: mazzo.carte };
    await this.riprova(() => db.ref().update({ ['prova/' + id]: { p: x.chiave, t: G.firebase.database.ServerValue.TIMESTAMP }, ['mazzi/' + id]: JSON.stringify(d), ['vetrina/' + id + '/n']: d.nome, ['vetrina/' + id + '/a']: d.autore, ['vetrina/' + id + '/c']: d.carte.length }));
  }
  async togli(id) {
    const db = await this.collega(), x = this.mio(id); if (!x) return;
    await this.riprova(async () => { if (await this.voce(id)) await this.leva(db, id, x.chiave) }); this.dimentica(id);
  }
  // oltre il limite se ne va il più vecchio tra quelli che non hanno mai avuto una stella. Chi l'ha creato lo tiene sul telefono.
  async faiPosto(db, nuovo) {
    await this.riprova(async () => { if (await this.quanti(db) <= LIMITE) return; const v = (await this.elenco()).filter(x => x.mai && x.id !== nuovo).sort((a, b) => a.t - b.t)[0]; if (v) await this.leva(db, v.id) });
  }
  async leva(db, id, chiave) { const n = await this.quanti(db) - 1; await db.ref().update({ ['mazzi/' + id]: null, ['vetrina/' + id]: null, ['chiavi/' + id]: null, ['stelle/' + id]: null, numero: chiave ? { n, id, p: chiave } : { n, id } }) }
  // dà o toglie la stella di questo telefono, e restituisce quante sono
  async stella(id) {
    const db = await this.collega(), gia = this.voto(id), u = gia || segreto();
    const s = await this.riprova(async () => { const v = await this.voce(id); if (!v) throw errore('Questo mazzo non c\'è più.'); const s = v.stelle + (gia ? -1 : 1);
      await db.ref().update({ ['vetrina/' + id + '/s']: s, ['stelle/' + id + '/u']: u, ['stelle/' + id + '/v/' + u]: gia ? null : true }); return s });
    const l = this.memoria.get('stelle') || {}; if (gia) delete l[id]; else l[id] = u; this.memoria.set('stelle', l); return s;
  }
  async quanti(db) { return +(await db.ref('numero/n').once('value')).val() || 0 }
  // se due telefoni scrivono insieme il database ne rifiuta uno, che rilegge i conti e riprova
  async riprova(f) { for (let i = 0; ; i++) try { return await f() } catch (e) { if (e.gioco || i > 3) throw e; await new Promise(k => setTimeout(k, 150 + Math.random() * 400)) } }
}
G.Mazzi = { Mazzo, Archivio, Vetrina };
})(typeof window === 'undefined' ? globalThis : window);
