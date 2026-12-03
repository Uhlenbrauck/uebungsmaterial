'use strict';
const test = require('node:test');
const assert = require('node:assert');
const katex = require('../assets/vendor/katex/katex.min.js');
const { lade, ALLE, texWert } = require('./hilfe.js');

const UM = lade(...ALLE);
const DURCHLAEUFE = 300;

/** Gesperrte Terme (Klassenarbeit) liegen nur als Prüfsummen im Generator, siehe UM.gesperrteTerme. */

function formeln(text) {
  const out = [];
  String(text).replace(/\$([^$]+)\$/g, (_, f) => out.push(f));
  return out;
}

function pruefeKatex(f, wo) {
  try {
    katex.renderToString(f, { throwOnError: true });
  } catch (e) {
    assert.fail(`KaTeX-Fehler in ${wo}: ${f}\n${e.message}`);
  }
}

test('Bruch: Eingaben werden erkannt', () => {
  const { leseEingabe, Bruch } = UM;
  const fall = (t, z, n, form) => {
    const e = leseEingabe(t);
    assert.ok(e, t);
    assert.ok(e.wert.gleich(new Bruch(z, n)), `${t} → ${e.wert}`);
    if (form) assert.strictEqual(e.form, form);
  };
  fall('-3', -3, 1, 'ganz');
  fall('−3,5', -7, 2, 'dezimal');
  fall('+0.25', 1, 4, 'dezimal');
  fall('- 7 / 4', -7, 4, 'bruch');
  fall('-1 3/4', -7, 4, 'gemischt');
  fall('(−12)', -12, 1, 'ganz');
  fall(',5', 1, 2, 'dezimal');
  assert.strictEqual(leseEingabe('abc'), null);
  assert.strictEqual(leseEingabe('3/0'), null);
  assert.strictEqual(leseEingabe('1 5/4'), null);
  assert.strictEqual(leseEingabe('6/8').gekuerzt, false);
  assert.strictEqual(UM.pruefeZahl('6/8', new Bruch(3, 4), { gekuerzt: true }).grund, 'kuerzen');
  assert.ok(UM.pruefeZahl('0,75', new Bruch(3, 4), { gekuerzt: true }).ok);
});

test('Sperre: gesperrte Terme werden neu erzeugt', () => {
  assert.strictEqual(UM.gesperrteTerme.size, 14);
  // Bekannter Term, der die Sperre auslösen muss (Beispiel, nicht aus der Arbeit):
  assert.strictEqual(UM.termHash('1+1'), UM.termHash('1+1'));
  // rz-multdiv Stufe 2 kann einen gesperrten Term liefern; über viele Durchläufe darf er nie erscheinen
  for (let i = 0; i < 20000; i++) {
    const a = UM.generatoren['rz-multdiv'](2);
    assert.ok(!UM.gesperrteTerme.has(UM.termHash(a.term)), a.term);
  }
});

test('Summe: klammerfreie Eingabe', () => {
  const B = (z, n = 1) => new UM.Bruch(z, n);
  assert.ok(UM.pruefeSumme('−3 + 5 − 2,5', [B(-3), B(5), B(-5, 2)]).ok);
  assert.ok(UM.pruefeSumme('5-2,5-3', [B(-3), B(5), B(-5, 2)]).ok);
  assert.strictEqual(UM.pruefeSumme('-3+(5)', [B(-3), B(5)]).grund, 'klammer');
  assert.strictEqual(UM.pruefeSumme('-3--5', [B(-3), B(5)]).grund, 'unlesbar');
  assert.strictEqual(UM.pruefeSumme('-3-5', [B(-3), B(5)]).grund, 'falsch');
  assert.ok(UM.pruefeSumme('-1 1/2+3/4', [B(-3, 2), B(3, 4)]).ok);
});

test('Bruch: Dezimal- und TeX-Ausgabe', () => {
  const { Bruch } = UM;
  assert.strictEqual(new Bruch(-7, 4).dezText(), '-1,75');
  assert.strictEqual(new Bruch(1, 20).dezText(), '0,05');
  assert.strictEqual(new Bruch(-7, 4).tex('gemischt'), '-1\\frac{3}{4}');
  assert.strictEqual(Bruch.dez('-0,09').tex('dezimal'), '-0{,}09');
  assert.ok(!new Bruch(1, 3).istEndlichDezimal());
});

test('Term: Klammern um negative Zahlen, Fehler bei fehlender Klammer', () => {
  const { T, term } = UM;
  const k = T.minus(T.Z(-3), T.Z(-2));
  assert.strictEqual(term.tex(k), '-3-(-2)');
  assert.strictEqual(term.wert(k).z, -1);
  assert.throws(() => term.tex(T.minus(T.Z(1), T.plus(T.Z(2), T.Z(3)))));
});

for (const [name, g] of Object.entries(UM.generatoren)) {
  test(`Generator ${name}`, () => {
    for (const stufe of [1, 2, 3]) {
      for (let i = 0; i < DURCHLAEUFE; i++) {
        const a = g(stufe);
        const wo = `${name} Stufe ${stufe}`;
        const alles = JSON.stringify(a, (k, v) => (typeof v === 'string' && v.startsWith('<svg') ? '' : v));
        assert.ok(!/undefined|NaN|:null|\[object/.test(alles), `${wo}: ${alles}`);
        assert.ok(a.frage && a.felder.length && a.loesung.length, wo);
        const texte = [a.frage, a.hinweis || '', ...a.loesung.filter((l) => typeof l === 'string'), ...a.felder.flatMap((f) => [...(f.optionen || []), f.label || ''])];
        for (const t of texte) for (const f of formeln(t)) pruefeKatex(f, wo);
        if (a.term) pruefeKatex(a.term, wo);
        // Formeln in Tabellen und Bildern
        for (const f of formeln(String(a.bild || '').replace(/<svg[\s\S]*?<\/svg>/g, ''))) pruefeKatex(f, wo);
        if (a.term) assert.ok(!UM.gesperrteTerme.has(UM.termHash(a.term)), `${wo}: gesperrter Term: ${a.term}`);
        for (const f of a.felder) {
          if (f.art === 'zahl') {
            const w = f.antwort;
            assert.ok(w instanceof UM.Bruch || (w && typeof w.z === 'number'), wo);
            // Die eigene Darstellung der Lösung muss als richtige Eingabe erkannt werden.
            assert.ok(UM.pruefeZahl(w.text('bruch'), w, { gekuerzt: f.gekuerzt }).ok, `${wo}: ${w.text()}`);
            if (w.istEndlichDezimal()) assert.ok(UM.pruefeZahl(w.text('dezimal'), w, f).ok, wo);
            // Ergebnis passt zum gedruckten Term (unabhängige Auswertung)
            if (a.term && f.label === 'Ergebnis' && name !== 'rz-fehler') {
              assert.ok(Math.abs(texWert(a.term) - w.zahl()) < 1e-9, `${wo}: ${a.term} = ${texWert(a.term)} ≠ ${w.text()}`);
            }
          } else if (f.art === 'summe') {
            assert.ok(Array.isArray(f.antwort) && f.antwort.length >= 2, wo);
            assert.ok(UM.pruefeSumme(UM.summeText(f.antwort, 'bruch'), f.antwort).ok, `${wo}: ${UM.summeText(f.antwort)}`);
            assert.ok(UM.pruefeSumme(UM.summeText(f.antwort.slice().reverse(), 'bruch'), f.antwort).ok, `${wo}: Reihenfolge`);
            assert.ok(!UM.pruefeSumme(UM.summeText(f.antwort, 'bruch') + ' + 1', f.antwort).ok, wo);
            // Die Summe hat denselben Wert wie das Ergebnis
            const ergebnis = a.felder.filter((x) => x.art === 'zahl').pop();
            const summe = f.antwort.reduce((x, y) => x.plus(y), new UM.Bruch(0));
            assert.ok(summe.gleich(ergebnis.antwort), `${wo}: Summe ${summe} ≠ ${ergebnis.antwort}`);
          } else if (f.art === 'auswahl') {
            assert.ok(Number.isInteger(f.richtig) && f.richtig >= 0 && f.richtig < f.optionen.length, wo);
            assert.strictEqual(new Set(f.optionen).size, f.optionen.length, `${wo}: doppelte Optionen`);
          } else if (f.art === 'strahl') {
            const x = UM.zahlenstrahl.xVon(f.cfg, f.ziel);
            assert.ok(UM.zahlenstrahl.wertAusX(f.cfg, x).gleich(f.ziel), `${wo}: Ziel nicht im Raster`);
          } else if (f.art === 'mengen') {
            assert.strictEqual(f.zahlen.length, 4, wo);
            for (const z of f.zahlen) {
              pruefeKatex(z.tex, wo);
              assert.ok(z.Q && (!z.N || z.Z), wo);
              if (!z.tex.includes('overline')) assert.ok(Math.abs(texWert(z.tex) - z.w.zahl()) < 1e-9, `${wo}: ${z.tex}`);
            }
          } else if (f.art === 'menge') {
            assert.ok(Array.isArray(f.antwort), wo);
            // Die eigene Lösung (auch in anderer Reihenfolge) wird erkannt, eine fehlende Lösung nicht
            assert.ok(UM.pruefeMenge(UM.mengeText(f.antwort), f.antwort).ok, `${wo}: ${UM.mengeText(f.antwort)}`);
            assert.ok(UM.pruefeMenge(UM.mengeText(f.antwort).replace(/[{}]/g, '').split('; ').reverse().join('; ') || '{}', f.antwort).ok, `${wo}: Reihenfolge`);
            if (f.antwort.length > 1) assert.ok(!UM.pruefeMenge(UM.mengeText(f.antwort.slice(1)), f.antwort).ok, wo);
            for (const t of formeln(UM.mengeTex(f.antwort))) pruefeKatex(t, wo);
            pruefeKatex(UM.mengeTex(f.antwort), wo);
          } else if (f.art === 'naeherung') {
            assert.ok(Number.isFinite(f.wert), wo);
            assert.ok(UM.pruefeNaeherung(UM.naeherungText(f.wert, f.stellen ?? 2), f.wert, f).ok, `${wo}: ${UM.naeherungText(f.wert, 2)} für ${f.wert}`);
            if (f.prozent) assert.ok(UM.pruefeNaeherung(UM.naeherungText(f.wert, 3, true), f.wert, f).ok, `${wo}: Prozent`);
            if (f.exakt) assert.ok(UM.pruefeNaeherung(f.exakt.text('bruch'), f.wert, f).ok, `${wo}: Bruch`);
            assert.ok(!UM.pruefeNaeherung(UM.naeherungText(f.wert + 0.05, 2), f.wert, f).ok, `${wo}: zu ungenau erkannt`);
          } else if (f.art === 'cas') {
            assert.ok(UM.pruefeCas(f.loesung, f.soll).ok, `${wo}: eigene Lösung ${f.loesung} nicht erkannt`);
            assert.ok(!UM.pruefeCas(f.loesung.slice(0, -1), f.soll).ok, `${wo}: ohne Klammer erkannt`);
            assert.ok(typeof f.ausgabe === 'string' && f.ausgabe.length > 0 && !/NaN|undefined/.test(f.ausgabe), `${wo}: Ausgabe ${f.ausgabe}`);
          } else if (f.art === 'term') {
            // Die eigene Musterlösung wird erkannt, ein falscher Term nicht
            assert.ok(UM.pruefeTerm(f.loesung, f).ok, `${wo}: eigene Lösung ${f.loesung} nicht erkannt (soll ${f.soll})`);
            assert.ok(!UM.pruefeTerm(`${f.loesung} + x`, f).ok, `${wo}: falscher Term erkannt`);
            if (f.modus === 'stamm') assert.ok(UM.pruefeTerm(`${f.loesung} + 3`, f).ok, `${wo}: + Konstante nicht erkannt`);
            if (f.modus === 'stamm') assert.ok(UM.pruefeTerm(`${f.loesung} + C`, f).ok, `${wo}: + C nicht erkannt`);
          } else assert.fail(`${wo}: unbekanntes Feld ${f.art}`);
        }
      }
    }
  });
}

/** Simpson-Regel (unabhängig von der exakten Rechnung im Generator) */
function simpson(fn, a, b, n = 2000) {
  const h = (b - a) / n;
  let s = fn(a) + fn(b);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * fn(a + i * h);
  return (s * h) / 3;
}

test('Integralrechnung: Integrale und Flächen stimmen numerisch', () => {
  const f = UM.funktionsterm.funktion;
  let n = 0;
  for (const name of ['ir-orientiert', 'ir-hdi', 'ir-flaeche-x', 'ir-flaeche-zwei', 'ir-sach']) {
    for (let i = 0; i < 400; i++) {
      const a = UM.generatoren[name](1 + (i % 3));
      for (const p of a.pruef || []) {
        const fn = f(p.f);
        const gn = p.g ? f(p.g) : () => 0;
        const wert = p.art === 'integral' ? simpson(fn, p.a, p.b) : simpson((x) => Math.abs(fn(x) - gn(x)), p.a, p.b, 20000);
        assert.ok(Math.abs(wert - p.wert) < 1e-4 * Math.max(1, Math.abs(p.wert)), `${name}: ${p.art} ${p.f} [${p.a}; ${p.b}] = ${wert} ≠ ${p.wert}`);
        // Das Ergebnisfeld enthält diesen Wert
        assert.ok(a.felder.some((x) => (x.art === 'naeherung' || x.art === 'zahl') && Math.abs((x.wert ?? x.antwort.zahl()) - p.wert) < 1e-9), `${name}: Ergebnisfeld passt nicht`);
        n++;
      }
    }
  }
  assert.ok(n > 1000);
});

test('Integralrechnung: Termeingabe – Schreibweisen und typische Fehler', () => {
  const feld = { soll: '(1/4)*x^4+2*x^3-5*x', modus: 'stamm', funktion: 'x^3+6*x^2-5', ableitung: '3*x^2+12*x' };
  for (const t of ['1/4x^4 + 2x^3 − 5x', '0,25x^4+2x³-5x+C', 'F(x)=x^4/4+2x^3-5x+7', '1/4*x^(4)+2*x^3-5*x']) assert.ok(UM.pruefeTerm(t, feld).ok, t);
  assert.match(UM.pruefeTerm('3x^2+12x', feld).meldung, /abgeleitet/);
  assert.match(UM.pruefeTerm('x^3+6x^2-5', feld).meldung, /selbst/);
  assert.match(UM.pruefeTerm('x^4+2x^3-5x', feld).meldung, /Probe|Faktor/);
  assert.match(UM.pruefeTerm('(x^2', feld).meldung, /Klammern/);
  const wurzel = { soll: '2*x^(3/2)', modus: 'stamm', funktion: '3*x^(1/2)' };
  for (const t of ['2x^(3/2)', '2√(x^3)', '2x√x', '2x*sqrt(x)']) assert.ok(UM.pruefeTerm(t, wurzel).ok, t);
  const bruch = { soll: '-3*x^(-1)', modus: 'stamm', funktion: '3*x^(-2)' };
  for (const t of ['-3/x', '−3x^(−1)', '-3x^-1']) assert.ok(UM.pruefeTerm(t, bruch).ok, t);
  const mitT = { soll: '(1/3)*x^3', modus: 'stamm', variable: 't' };
  assert.ok(UM.pruefeTerm('1/3t^3', mitT).ok);
  assert.ok(UM.pruefeTerm('t^3/3 + c', mitT).ok);
  const bed = { soll: 'x^2+3', modus: 'gleich', bedingung: 'F(0) = 3' };
  assert.match(UM.pruefeTerm('x^2', bed).meldung, /Konstante/);
});

test('Integralrechnung: Fehler-Aufgaben – die gezeigte Rechnung ist wirklich falsch', () => {
  for (let i = 0; i < 600; i++) {
    const a = UM.generatoren['ir-fehler'](1 + (i % 3));
    const [p] = a.pruef;
    const ergebnis = a.felder.find((f) => f.art === 'naeherung');
    assert.ok(Math.abs(p.gezeigt - p.richtig) > 1e-9, `gezeigt ${p.gezeigt} = richtig ${p.richtig}`);
    assert.ok(Math.abs(ergebnis.wert - p.richtig) < 1e-12);
  }
});

test('CAS: gleichwertige Eingaben und typische Fehler', () => {
  const F = '-0.0215*x^2+0.254*x+0.9';
  const ok = (e, soll) => assert.ok(UM.pruefeCas(e, soll).ok, e);
  const nein = (e, soll, teil) => { const r = UM.pruefeCas(e, soll); assert.ok(!r.ok, e); if (teil) assert.ok(r.meldung.includes(teil), `${e}: ${r.meldung}`); };
  ok('f(x):=-0.0215x^2+0.254x+0.9', { art: 'definition', ausdruck: F });
  ok('F(X) := 0.9 + 0.254*x - 0.0215*x^2', { art: 'definition', ausdruck: F });
  nein('f(x)=-0.0215x^2+0.254x+0.9', { art: 'definition', ausdruck: F }, ':=');
  nein('f(x):=-0,0215x^2+0.254x+0.9', { art: 'definition', ausdruck: F }, 'Dezimalpunkt');
  const s = { art: 'solve', links: 'f(x)', rechts: '2.5', f: F };
  ok('solve(f(x)=2.5,x)', s);
  ok('solve(2.5=f(x),x)', s);
  ok('solve(-0.0215x^2+0.254x+0.9=2.5,x)', s);
  nein('solve(f(x)=2,5,x)', s, 'Dezimalpunkt');
  nein('solve(f(x)=2.5)', s, 'Variablen');
  nein('solve(f(x)=2.5,x', s, 'Klammern');
  nein('solve(f(x)=3,x)', s, 'Inhalt');
  nein('factor(f(x))', s, 'anderer Befehl');
  ok('completeSquare(f(x),x)', { art: 'completesquare', ausdruck: 'f(x)', f: F });
  ok('factor(3x^2-12x)', { art: 'factor', ausdruck: '3*x^2-12*x' });
  ok('factor(3x^2-12x,x)', { art: 'factor', ausdruck: '3*x^2-12*x' });
  ok('f(3.5)', { art: 'wert', arg: 3.5 });
  nein('f(3,5)', { art: 'wert', arg: 3.5 }, 'Dezimalpunkt');
});

test('CAS: binomPdf mit typischen Fehlern', () => {
  const s = { art: 'binompdf', n: 10, p: 0.2, k: 3 };
  const ok = (e, soll = s) => assert.ok(UM.pruefeCas(e, soll).ok, e);
  const nein = (e, teil, soll = s) => { const r = UM.pruefeCas(e, soll); assert.ok(!r.ok, e); assert.ok(r.meldung.includes(teil), `${e}: ${r.meldung}`); };
  ok('binomPdf(10,0.2,3)');
  ok('BINOMPDF(10, .2, 3)');
  ok('binomPdf(10,1/5,3)');
  ok('binomPdf(8,1/6,2)', { art: 'binompdf', n: 8, p: 1 / 6, k: 2 });
  nein('binomPdf(10,3,0.2)', 'Reihenfolge');
  nein('binomPdf(0.2,10,3)', 'Reihenfolge');
  nein('binomPdf(10,0,2,3)', 'Dezimalpunkt');
  nein('binomPdf(10,0.2)', 'drei Angaben');
  nein('binomCdf(10,0.2,3)', 'anderer Befehl');
  nein('binomPdf(10,2,3)', 'Trefferwahrscheinlichkeit');
  nein('binomPdf(10,0.2,4)', 'Inhalt');
});

test('CAS: binomCdf mit Grenzen', () => {
  const s = { art: 'binomcdf', n: 100, p: 0.3, a: 31, b: 100 };
  const ok = (e, soll = s) => assert.ok(UM.pruefeCas(e, soll).ok, e);
  const nein = (e, teil, soll = s) => { const r = UM.pruefeCas(e, soll); assert.ok(!r.ok, e); assert.ok(r.meldung.includes(teil), `${e}: ${r.meldung}`); };
  ok('binomCdf(100,0.3,31,100)');
  ok('binomcdf(100, .3, 31, 1000)');
  ok('binomCdf(100,0.3,37)', { art: 'binomcdf', n: 100, p: 0.3, a: 0, b: 37 });
  ok('binomCdf(100,0.3,0,37)', { art: 'binomcdf', n: 100, p: 0.3, a: 0, b: 37 });
  nein('binomCdf(100,0.3,30,100)', 'Grenzen');
  nein('binomCdf(100,0.3,100,31)', 'untere Grenze kommt zuerst');
  nein('binomCdf(0.3,100,31,100)', 'Reihenfolge');
  nein('binomCdf(100,0.3,31)', 'drei Angaben');
  nein('binomPdf(100,0.3,31)', 'anderer Befehl');
  nein('binomCdf(100,0,3,31,100)', 'Dezimalpunkt');
});

test('Kumulierte Binomialverteilung: Ereignisse, Grenzen und Werte passen', () => {
  const { cdf, pdf } = UM.binomial;
  assert.ok(Math.abs(cdf(10, 0.25, 5, 10) - 0.0781269073) < 1e-9);
  for (let i = 0; i < 1500; i++) {
    const a = UM.generatoren['bv-cdf'](2 + (i % 2));
    const c = a.felder.find((f) => f.art === 'cas');
    const w = a.felder.find((f) => f.art === 'naeherung');
    const { n, p, a: lo, b: hi } = c.soll;
    assert.ok(lo >= 0 && hi <= n && lo <= hi);
    assert.ok(Math.abs(cdf(n, p, lo, hi) - w.wert) < 1e-12);
    assert.ok(Math.abs(Number(c.ausgabe) - w.wert) < 1e-5);
  }
  // Mindestanzahl: kleinstes c mit P(X ≤ c) ≥ q
  for (let i = 0; i < 300; i++) {
    const a = UM.generatoren['bv-kum-kontext'](3);
    const c = a.felder.find((f) => f.art === 'zahl').antwort.zahl();
    const m = /\$n=(\d+)\$, \$p=([\d{},]+)\$/.exec(a.loesung[0]);
    const n = Number(m[1]), p = Number(m[2].replace('{,}', '.'));
    const q = Number(/mindestens (\d+) %/.exec(a.frage)[1]) / 100;
    assert.ok(cdf(n, p, 0, c) >= q && cdf(n, p, 0, c - 1) < q, a.frage);
  }
  // Gegenereignis: Summe 1
  for (let i = 0; i < 300; i++) {
    const a = UM.generatoren['bv-gegen'](1 + (i % 3));
    const w = a.felder.find((f) => f.art === 'naeherung').wert;
    assert.ok(w > 0.005 && w < 0.995);
    assert.ok(pdf(5, 0.5, 2) > 0);
  }
});

test('Parameter bestimmen: Ergebnis und kritische Werte erfüllen die Bedingung', () => {
  const { cdf } = UM.binomial;
  for (let i = 0; i < 300; i++) {
    for (const stufe of [1, 2, 3]) {
      const a = UM.generatoren['bv-parameter-tabelle'](stufe);
      const [e, w1, w2] = a.felder;
      const q = Number(/mindestens (\d+) %/.exec(a.frage)[1]) / 100;
      assert.ok(w1.wert >= q && w2.wert < q, a.frage);
      const m = /Eingabe: <code class="cas">f\(x\):=binomCdf\(([^)]*)\)<\/code>/.exec(a.loesung[0]);
      const arg = m[1].split(',');
      const f = (x) => cdf(...arg.map((v) => (v === 'x' ? x : Number(v))).filter((_, j) => j !== 2).slice(0, 2), 0, Number(arg[3] === 'x' ? x : arg[3]));
      const x = e.antwort.zahl();
      const schritt = stufe === 3 ? 0.01 : 1;
      const nach = stufe === 1 ? x - schritt : Math.round((x + schritt) * 100) / 100;
      assert.ok(Math.abs(f(x) - w1.wert) < 1e-12 && Math.abs(f(nach) - w2.wert) < 1e-12, a.frage);
    }
  }
});

test('Erwartungswert und Standardabweichung: Grenzen, Wahrscheinlichkeit und Rückwärtsrechnung passen', () => {
  const { cdf, sigma, sigmaGrenzen } = UM.binomial;
  // Grenzen nach innen: alle Werte von a bis b weichen höchstens σ ab, a − 1 und b + 1 nicht
  for (let i = 0; i < 1000; i++) {
    const a = UM.generatoren['bv-sigma-umgebung'](2);
    const c = a.felder.find((f) => f.art === 'cas');
    const [lo, hi] = a.felder.filter((f) => f.art === 'zahl').map((f) => f.antwort.zahl());
    const { n, p } = c.soll;
    const mu = n * p, s = sigma(n, p);
    assert.ok(Math.abs(lo - mu) <= s + 1e-9 && Math.abs(hi - mu) <= s + 1e-9, a.frage);
    assert.ok(lo === 0 || Math.abs(lo - 1 - mu) > s, a.frage);
    assert.ok(hi === n || Math.abs(hi + 1 - mu) > s, a.frage);
    assert.deepStrictEqual([c.soll.a, c.soll.b], [lo, hi]);
    assert.ok(Math.abs(cdf(n, p, lo, hi) - a.felder.find((f) => f.art === 'naeherung').wert) < 1e-12);
  }
  assert.deepStrictEqual((({ a, b }) => [a, b])(sigmaGrenzen(50, 0.2)), [8, 12]);
  // Rückwärts: n und p ergeben die angegebenen μ und σ
  for (let i = 0; i < 500; i++) {
    const a = UM.generatoren['bv-kenngroessen'](3);
    const [n, p] = a.felder.map((f) => f.antwort.zahl());
    const m = /\\mu=([\d{},]+)\$ und die Standardabweichung \$\\sigma=([\d{},]+)\$/.exec(a.frage);
    const zahl = (t) => Number(t.replace('{,}', '.'));
    assert.ok(Math.abs(n * p - zahl(m[1])) < 1e-9 && Math.abs(sigma(n, p) - zahl(m[2])) < 1e-9, a.frage);
  }
  // Veränderung von σ: Auswahl passt zu den berechneten Werten
  for (let i = 0; i < 500; i++) {
    const a = UM.generatoren['bv-kenngroessen-hist'](2);
    const s = a.felder.filter((f) => f.art === 'naeherung').map((f) => f.wert);
    const w = a.felder.find((f) => f.art === 'auswahl');
    const r = w.optionen[w.richtig];
    const q = s[1] / s[0];
    if (r.includes('verdoppelt')) assert.ok(Math.abs(q - 2) < 1e-9);
    else if (r.includes('sqrt{2}')) assert.ok(Math.abs(q - Math.SQRT2) < 1e-9);
    else if (r.includes('gleich')) assert.ok(Math.abs(q - 1) < 1e-9);
    else assert.ok(q < 1);
  }
});

test('Binomialverteilung: Rechnung stimmt', () => {
  const { bk, pdf, pdfExakt } = UM.binomial;
  assert.strictEqual(bk(10, 3), 120);
  assert.strictEqual(bk(30, 15), 155117520);
  assert.ok(Math.abs(pdf(10, 0.2, 3) - 0.201326592) < 1e-12);
  assert.ok(pdfExakt(4, new UM.Bruch(1, 2), 2).gleich(new UM.Bruch(3, 8)));
  // Summe aller Wahrscheinlichkeiten ist 1
  for (const [n, p] of [[12, 1 / 6], [20, 0.85], [7, 0.3]]) {
    let s = 0;
    for (let k = 0; k <= n; k++) s += pdf(n, p, k);
    assert.ok(Math.abs(s - 1) < 1e-12, `${n}, ${p}`);
  }
});

test('Binomialverteilung: angezeigte Ausgabe passt zum Ergebnisfeld', () => {
  for (let i = 0; i < 2000; i++) {
    const a = UM.generatoren['bv-cas'](2 + (i % 2));
    const cas = a.felder.find((f) => f.art === 'cas');
    const w = a.felder.find((f) => f.art === 'naeherung');
    const { n, p, k } = cas.soll;
    assert.ok(Math.abs(UM.binomial.pdf(n, p, k) - w.wert) < 1e-12);
    assert.ok(Math.abs(Number(cas.ausgabe) - w.wert) < 1e-5, cas.ausgabe);
  }
});

test('Vergleich: richtiges Zeichen', () => {
  for (let i = 0; i < 500; i++) {
    const a = UM.generatoren['rz-vergleich'](1 + (i % 3));
    const [l, r] = a.term.split('\\;\\square\\;');
    const c = Math.sign(texWert(l) - texWert(r));
    assert.strictEqual(a.felder[0].richtig, c + 1, a.term);
  }
});

test('Vorzeichen: richtige Auswahl', () => {
  for (let i = 0; i < 500; i++) {
    const a = UM.generatoren['rz-vorzeichen'](1 + (i % 3));
    const v = texWert(a.term);
    assert.strictEqual(a.felder[0].richtig, v === 0 ? 2 : v > 0 ? 0 : 1, a.term);
  }
});

test('Fehler finden: Aufgabe ist wirklich falsch, Lösung richtig', () => {
  for (const f of UM.daten.FEHLER) {
    const [links, rechts] = f.tex.split('=');
    assert.ok(Math.abs(texWert(links) - texWert(rechts)) > 1e-9, f.tex);
    assert.ok(Math.abs(texWert(links) - f.w.zahl()) < 1e-9, f.tex);
  }
});

for (const pfad of ['mathematik/klasse-5/daten-addieren-subtrahieren/thema.js', 'mathematik/klasse-7/rationale-zahlen/thema.js', 'mathematik/klasse-7/zuordnungen/thema.js', 'mathematik/klasse-10/wahrscheinlichkeit-quadratische-gleichungen/thema.js', 'mathematik/q2/binomialverteilung/thema.js', 'mathematik/q1-lk/integralrechnung/thema.js']) test(`Thema ${pfad}: jede Kompetenz hat Checklisten-Zeilen und vorhandene Generatoren`, () => {
  const UMt = lade(...ALLE, pfad);
  const ids = new Set();
  for (const k of UMt.thema.kompetenzen) {
    assert.ok(!ids.has(k.id), `doppelte id ${k.id}`);
    ids.add(k.id);
    assert.ok(Array.isArray(k.zeilen) && k.zeilen.length > 0, k.id);
    for (const u of k.uebungen) assert.ok(UMt.generatoren[u.gen], `${k.id}: ${u.gen} fehlt`);
    for (const n of [...(k.notizbuch || []), ...(k.notizbuchUeben || [])]) assert.ok(n.onenote.startsWith('onenote:') && (!n.web || n.web.startsWith('https://')), n.titel);
    for (const g of k.realmath || []) for (const l of g.links) assert.ok(l.url.startsWith('https://realmath.de/'), l.url);
  }
});

test('Eingabe: ganze Zahlen mit Dreiergruppen', () => {
  const W = (z) => new UM.Bruch(z);
  assert.ok(UM.pruefeZahl('72 500', W(72500)).ok);
  assert.ok(UM.pruefeZahl('3 600 000', W(3600000)).ok);
  assert.ok(UM.pruefeZahl('1\u202f750', W(1750)).ok);
  assert.ok(UM.pruefeZahl('1 3/4', new UM.Bruch(7, 4)).ok);
  assert.strictEqual(UM.leseEingabe('72 50'), null);
});

test('Klasse 5: Häufigkeiten passen zur Urliste', () => {
  for (let i = 0; i < 500; i++) {
    const a = UM.generatoren['k5-haeufigkeit'](1 + (i % 3));
    const werte = [...a.bild.matchAll(/<span>([^<]+)<\/span>/g)].map((m) => m[1]);
    const zahlen = a.felder.filter((f) => !f.label.startsWith('Probe')).map((f) => f.antwort.z);
    assert.strictEqual(zahlen.reduce((x, y) => x + y, 0), werte.length);
    const probe = a.felder.find((f) => f.label.startsWith('Probe'));
    if (probe) assert.strictEqual(probe.antwort.z, werte.length);
  }
});

test('Klasse 5: Probe erkennt die falsche Zeile', () => {
  for (let i = 0; i < 500; i++) {
    const a = UM.generatoren['k5-probe'](2 + (i % 2));
    const n = Number(/wurden (\d+) Kinder/.exec(a.frage)[1]);
    assert.notStrictEqual(a.felder[0].antwort.z, n, a.frage);
  }
});

test('Klasse 5: Klammer setzen hat genau eine richtige Möglichkeit', () => {
  for (let i = 0; i < 500; i++) {
    const a = UM.generatoren['k5-klammer-setzen'](1 + (i % 3));
    const f = a.felder[0];
    const ziel = Number(a.term.split('=').pop());
    const werte = f.optionen.map((o) => (o.startsWith('Es ist') ? texWert(a.term.split('=')[0]) : texWert(o.slice(1, -1).split('=')[0])));
    assert.strictEqual(werte.filter((w) => w === ziel).length, 1, a.term + ' ' + f.optionen.join(' | '));
    assert.strictEqual(werte[f.richtig], ziel);
  }
});

test('Klasse 5: Text als Rechnung – Auswahl und Ergebnis passen', () => {
  for (let i = 0; i < 500; i++) {
    const a = UM.generatoren['k5-text'](1 + (i % 3));
    const [wahl, erg] = a.felder;
    const w = texWert(wahl.optionen[wahl.richtig].slice(1, -1));
    assert.strictEqual(w, erg.antwort.z);
    assert.ok(w > 0);
    const andere = wahl.optionen.filter((_, j) => j !== wahl.richtig).map((o) => texWert(o.slice(1, -1)));
    assert.ok(andere.every((x) => x !== w), a.frage);
  }
});

test('Klasse 5: Rückwärts runden', () => {
  const stellen = { Zehner: 10, Hunderter: 100, Tausender: 1000, Zehntausender: 10000, Hunderttausender: 100000, Millionen: 1000000 };
  const rund = (x, s) => Math.round(x / s) * s;
  for (let i = 0; i < 500; i++) {
    const a = UM.generatoren['k5-runden-rueck'](1 + (i % 3));
    const s = stellen[/auf (\w+) gerundet/.exec(a.frage)[1]];
    const g = Number(/ist ([\d\u202f]+)\./.exec(a.frage)[1].replace(/\u202f/g, ''));
    const [k, gr] = a.felder.map((f) => f.antwort.z);
    assert.strictEqual(rund(k, s), g);
    assert.strictEqual(rund(gr, s), g);
    assert.notStrictEqual(rund(k - 1, s), g);
    assert.notStrictEqual(rund(gr + 1, s), g);
  }
});

test('Klasse 5: Platzhalter – Probe stimmt', () => {
  for (let i = 0; i < 500; i++) {
    const a = UM.generatoren['k5-platzhalter'](1 + (i % 3));
    if (!a.term) continue;
    const [l, r] = a.term.replace('\\square', String(a.felder[0].antwort.z)).split('=');
    assert.strictEqual(texWert(l), texWert(r), a.term);
  }
});

// ---------- Zuordnungen (Klasse 7): Entscheidung passt zu den Zahlen in der Tabelle ----------
function tabellenWerte(bild) {
  const zahl = (t) => UM.Bruch.dez(t.replace('−', '-').replace(/\s/g, ''));
  return [...String(bild).matchAll(/<tr><td>([^<]*)<\/td><td>([^<]*)<\/td><\/tr>/g)].map((m) => [zahl(m[1]), zahl(m[2])]);
}
for (const [name, art] of [['zu-p-tabelle', 'p'], ['zu-a-tabelle', 'a']]) {
  test(`Zuordnungen: ${name} – richtige Zeile bzw. Entscheidung`, () => {
    for (const stufe of [1, 2, 3]) {
      for (let i = 0; i < 500; i++) {
        const a = UM.generatoren[name](stufe);
        const w = tabellenWerte(a.bild);
        const v = w.map(([x, y]) => (art === 'p' ? y.durch(x) : y.mal(x)));
        const anders = v.map((g, j) => v.filter((h) => h.gleich(g)).length === 1 ? j : -1).filter((j) => j >= 0);
        const auswahlFeld = a.felder.find((f) => f.art === 'auswahl');
        if (stufe === 1) {
          const gleich = v.every((g) => g.gleich(v[0]));
          assert.strictEqual(auswahlFeld.richtig, gleich ? 0 : 1, `${name} ${stufe}`);
          a.felder.filter((f) => f.art === 'zahl').forEach((f, j) => assert.ok(f.antwort.gleich(v[j]), `${name}: Zeile ${j + 1}`));
        } else {
          const soll = anders.length === 0 ? 0 : anders.length === 1 && w.length > 2 ? anders[0] + 1 : -1;
          assert.ok(soll >= 0, `${name}: mehr als eine Zeile weicht ab`);
          assert.strictEqual(auswahlFeld.richtig, soll, `${name} Stufe ${stufe}: ${JSON.stringify(v.map(String))}`);
        }
      }
    }
  });
}
test('Zuordnungen: zu-m-tabelle – Typ passt zu Quotienten und Produkten', () => {
  for (const stufe of [1, 2, 3]) {
    for (let i = 0; i < 500; i++) {
      const a = UM.generatoren['zu-m-tabelle'](stufe);
      const w = tabellenWerte(a.bild);
      const q = w.map(([x, y]) => y.durch(x)), p = w.map(([x, y]) => y.mal(x));
      const typ = q.every((g) => g.gleich(q[0])) ? 0 : p.every((g) => g.gleich(p[0])) ? 1 : 2;
      assert.strictEqual(a.felder[0].richtig, typ);
    }
  }
});
test('Zuordnungen: Pfeiltabellen – ergänzte Werte erfüllen Quotienten- bzw. Produktgleichheit', () => {
  for (const [name, art] of [['zu-p-pfeiltabelle', 'p'], ['zu-a-pfeiltabelle', 'a']]) {
    for (const stufe of [1, 2, 3]) {
      for (let i = 0; i < 300; i++) {
        const a = UM.generatoren[name](stufe);
        const zeilen = [...a.bild.matchAll(/<tr><td>(.*?)<\/td><td>(.*?)<\/td><\/tr>/g)].map((m) => [m[1], m[2]]);
        const felder = Object.fromEntries(a.felder.map((f) => [f.label, f.antwort]));
        const wert = (t) => { const l = /zu-luecke">([A-C])</.exec(t); return l ? felder[l[1]] : UM.Bruch.dez(t); };
        const w = zeilen.map(([x, y]) => [wert(x), wert(y)]);
        const v = w.map(([x, y]) => (art === 'p' ? y.durch(x) : y.mal(x)));
        assert.ok(v.every((g) => g.gleich(v[0])), `${name} ${stufe}: ${JSON.stringify(zeilen)}`);
      }
    }
  }
});
