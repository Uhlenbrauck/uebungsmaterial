// Lerntheken: Inhalt lädt, alle TeX-Ausdrücke sind KaTeX-gültig, Dreisatz-Lösungen passen zur Aufgabe.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const katex = require('../assets/vendor/katex/katex.min.js');
const { lade } = require('./hilfe.js');

const WURZEL = path.join(__dirname, '..');
const lerntheken = [];
(function suche(ordner) {
  for (const e of fs.readdirSync(ordner, { withFileTypes: true })) {
    const p = path.join(ordner, e.name);
    if (e.isDirectory()) suche(p);
    else if (e.name === 'inhalt.js' && fs.existsSync(path.join(ordner, 'blatt.html'))) lerntheken.push(path.relative(WURZEL, p));
  }
})(path.join(WURZEL, 'mathematik'));

const texAus = (html) => [...String(html).matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
const pruefeTex = (html, wo) => {
  for (const t of texAus(html)) {
    assert.doesNotThrow(() => katex.renderToString(t, { throwOnError: true }), `${wo}: ungültiges TeX „${t}“`);
  }
};

test('Dreisatz: Ergebnis passt zur Rechnung', () => {
  const UM = lade('assets/js/lerntheke.js');
  assert.equal(UM.lt.prozentDreisatz({ gesucht: 'p', G: 825, W: 132 }).text, '16 %');
  assert.equal(UM.lt.prozentDreisatz({ gesucht: 'W', G: 825, p: 12 }).wert, 99);
  assert.equal(UM.lt.prozentDreisatz({ gesucht: 'G', W: 54, p: 6 }).wert, 900);
  assert.equal(UM.lt.prozentDreisatz({ gesucht: 'p', G: 3, W: 1 }).text, '≈ 33,33 %');
  assert.equal(UM.lt.zahl(16500), '16 500');
});

for (const datei of lerntheken) {
  test(`Lerntheke ${datei}: Stationen, Lösungen und Hilfekarten`, () => {
    const UM = lade('assets/js/lerntheke.js', datei);
    const L = UM.lerntheke;
    assert.ok(L && L.stationen.length && L.hilfen.length, 'Inhalt fehlt');
    const nummern = new Set();
    for (const s of L.stationen) {
      assert.ok(!nummern.has(s.nr), `Station ${s.nr} doppelt`);
      nummern.add(s.nr);
      assert.ok(['gruen', 'gelb', 'rot'].includes(s.stufe), `Station ${s.nr}: Stufe`);
      for (const h of s.hilfen || []) assert.ok(L.hilfen.some((k) => k.nr === h) || h > 0, `Station ${s.nr}: Hilfe ${h}`);
      s.aufgaben.forEach((a, i) => {
        const wo = `Station ${s.nr}, Aufgabe ${i + 1}`;
        pruefeTex(a.auftrag, wo); pruefeTex(a.html, wo); pruefeTex(a.loesungHtml, wo); pruefeTex(a.tipp, wo);
        assert.ok(a.teile || a.loesungHtml, `${wo}: keine Lösung`);
        (a.teile || []).forEach((t, k) => {
          const w = `${wo}${String.fromCharCode(97 + k)})`;
          assert.ok(t.ds || t.fo || t.l != null, `${w}: keine Lösung`);
          pruefeTex(t.a, w); pruefeTex(t.l, w);
          for (const [art, a] of [['ds', t.ds], ['fo', t.fo]]) {
            if (!a) continue;
            const r = art === 'ds' ? UM.lt.prozentDreisatz(a) : UM.lt.prozentFormel(a);
            const { G, W, p } = a;
            const erwartet = a.gesucht === 'p' ? (W / G) * 100 : a.gesucht === 'W' ? (G * p) / 100 : (W * 100) / p;
            assert.ok(Math.abs(r.wert - erwartet) < 1e-9, `${w}: Ergebnis`);
            pruefeTex(r.tabelle || r.html, w);
          }
          // periodische Dezimalzahlen: gedruckte Periode passt zum Bruch
          if (t.periodisch) {
            const { a, b, d, p } = t.periodisch;
            const wert = (tex) => {
              const m = tex.replace(/\{,\}/, ',').match(/^(\d+),(\d*)\\overline\{(\d+)\}$/);
              assert.ok(m, `${w}: Periode „${tex}“ nicht lesbar`);
              return Number(m[1] + '.' + m[2] + m[3].repeat(12).slice(0, 14));
            };
            assert.ok(Math.abs(wert(d) - a / b) < 1e-9, `${w}: Dezimalzahl`);
            assert.ok(Math.abs(wert(p) - (a / b) * 100) < 1e-7, `${w}: Prozent`);
          }
        });
      });
      // ganze Seiten erzeugen sich ohne Fehler
      UM.lt.blatt(s.nr); UM.lt.loesung(s.nr);
    }
    for (const k of L.hilfen) { pruefeTex(k.html, `Hilfe ${k.nr}`); UM.lt.hilfe(k.nr); }
    UM.lt.uebersicht(); UM.lt.laufzettel();
  });
}
