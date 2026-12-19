// Test dei nodi Code del workflow v2 (versionamento baseline). Esegue: node baseline-versioning.test.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const wf = JSON.parse(fs.readFileSync(path.join(__dirname, '../workflows/ffgg-controllo-territori-istat.v2.json'), 'utf8'));
const code = n => wf.nodes.find(x => x.name === n).parameters.jsCode;
// esegue il codice di un nodo con input e riferimenti ad altri nodi simulati
function run(name, input, refs = {}) {
  const wrap = a => a.map(json => ({ json }));
  const $ = nome => ({ all: () => wrap(refs[nome] || []), first: () => wrap(refs[nome] || [])[0] });
  const fn = vm.runInNewContext(`(function($input,$){${code(name)}\n})`);
  return JSON.parse(JSON.stringify(fn({ all: () => wrap(input), first: () => wrap(input)[0] }, $)));
}
const riga = (cod, v, stato) => ({ cod_istat_comune: cod, comune: 'C' + cod, sigla_provincia: 'TO', regione: 'Piemonte', popolazione: 100, versione: v, stato });
let n = 0; const ok = (nome, f) => { f(); n++; console.log('ok  -', nome); };

ok('baseline attiva: solo righe vecchie senza stato -> usa quelle', () => {
  const out = run('Leggi baseline', [riga('001001'), riga('001002')]);
  assert.strictEqual(out.length, 2);
});
ok('baseline attiva: versione attiva batte righe vecchie e versioni in corso', () => {
  const out = run('Leggi baseline', [riga('001001'), riga('001001', 'B', 'in_corso'), riga('001001', 'A', 'attiva'), riga('001002', 'A', 'attiva')]);
  assert.deepStrictEqual(out.map(i => i.json.versione), ['A', 'A']);
});
ok('baseline attiva: due versioni attive (scambio a meta) -> la piu recente', () => {
  const out = run('Leggi baseline', [riga('001001', '2026-01', 'attiva'), riga('001001', '2026-02', 'attiva')]);
  assert.strictEqual(out.length, 1); assert.strictEqual(out[0].json.versione, '2026-02');
});
ok('baseline attiva: tabella vuota -> un elemento vuoto (il confronto parte con baseline vuota)', () => {
  const out = run('Leggi baseline', [{}]);
  assert.deepStrictEqual(out, [{ json: {} }]);
});
ok('righe da salvare: nuova versione in stato in_corso, mai attiva', () => {
  const out = run('Righe da salvare', [], { 'Prepara righe baseline': [riga('001001'), riga('001002')] });
  assert.ok(out.every(i => i.json.stato === 'in_corso' && i.json.versione === out[0].json.versione));
});
ok('controlla salvataggio: completo -> passa', () => {
  const righe = [riga('1', 'V', 'in_corso'), riga('2', 'V', 'in_corso')];
  const out = run('Controlla salvataggio', righe, { 'Righe da salvare': righe });
  assert.strictEqual(out[0].json.righe, 2);
});
ok('controlla salvataggio: INTERRUZIONE (righe mancanti) -> errore, la baseline attiva resta quella di prima', () => {
  const attese = [riga('1', 'V', 'in_corso'), riga('2', 'V', 'in_corso'), riga('3', 'V', 'in_corso')];
  assert.throws(() => run('Controlla salvataggio', attese.slice(0, 1), { 'Righe da salvare': attese }), /Salvataggio incompleto: 1 righe su 3/);
});
ok('versioni da eliminare: tiene attiva + 2 archiviate, elimina le piu vecchie e gli incompleti', () => {
  const tab = [riga('1', 'v1', 'archiviata'), riga('1', 'v2', 'archiviata'), riga('1', 'v3', 'archiviata'), riga('1', 'v4', 'attiva'), riga('1', 'vX', 'in_corso'), riga('1', 'vNuova', 'attiva'), riga('9')];
  const out = run('Versioni da eliminare', tab, { 'Righe da salvare': [{ versione: 'vNuova' }] }).map(i => i.json.versione).sort();
  assert.deepStrictEqual(out, ['v1', 'vX']);
});
ok('versioni da eliminare: nulla da eliminare -> segnale nulla', () => {
  const out = run('Versioni da eliminare', [riga('1', 'v1', 'archiviata'), riga('1', 'v2', 'attiva')], { 'Righe da salvare': [{ versione: 'v2' }] });
  assert.deepStrictEqual(out, [{ json: { nulla: true } }]);
});
console.log(`\n${n} test passati`);
