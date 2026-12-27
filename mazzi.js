/* Caposbronzo: i mazzi di sfide. Qui ci sono i dati, le schermate stanno in officina.js.
   Mazzo     un mazzo e ciò che gli si può fare
   Archivio  i mazzi salvati su questo telefono
   Vetrina   i mazzi pubblicati da tutti, su Firebase */
(function (G) {
const M = G.Motore;
const errore = (t, ...v) => { const e = new Error(t); e.gioco = true; e.v = v; return e };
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

// collega: funzione che restituisce il database quando è pronto
class Vetrina {
  constructor(collega) { this.collega = collega }
  // l'elenco è leggero: titolo, autore e numero di sfide. Il mazzo intero si scarica solo quando serve.
  async elenco() {
    const s = await (await this.collega()).ref('vetrina').orderByKey().limitToLast(60).once('value'), l = []; s.forEach(x => { const v = x.val(); l.push({ id: x.key, nome: String(v.n), autore: String(v.a), quante: +v.c || 0 }) }); return l.reverse();
  }
  async scarica(id) {
    const s = await (await this.collega()).ref('mazzi/' + id).once('value'); if (!s.exists()) throw errore('Questo mazzo non c\'è più.');
    const m = new Mazzo({ ...JSON.parse(s.val()), id: nuovoId() }); if (!m.carte.length) throw errore('Questo mazzo è vuoto.'); return m;
  }
  async pubblica(mazzo, autore) {
    if (!mazzo.carte.length) throw errore('Il mazzo è vuoto.');
    const db = await this.collega(), id = db.ref('vetrina').push().key, d = { nome: mazzo.nome, autore, carte: mazzo.carte };
    await db.ref().update({ ['mazzi/' + id]: JSON.stringify(d), ['vetrina/' + id]: { n: d.nome, a: d.autore, c: d.carte.length, t: G.firebase.database.ServerValue.TIMESTAMP } });
    return id;
  }
}
G.Mazzi = { Mazzo, Archivio, Vetrina };
})(typeof window === 'undefined' ? globalThis : window);
