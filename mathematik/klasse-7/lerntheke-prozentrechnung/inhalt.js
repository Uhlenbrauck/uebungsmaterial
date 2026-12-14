/*
 * Lerntheke Prozentrechnung (Klasse 7) – Inhalt.
 * Stationen 1–12 mit Dreisatz (Hilfe 3–5), Stationen 13–14 mit Formeln (erst nach der Stunde mit AB 09, Hilfe 6).
 * Lösungen mit `ds` werden aus den Zahlen der Aufgabe berechnet (UM.lt.prozentDreisatz).
 */
(function (global) {
  'use strict';
  const UM = global.UM;
  const lt = UM.lt;

  // -------------------------------------------------------------- Hilfsfunktionen für Station 1

  /** Bruch z/n in Prozent (Ergebnistext) */
  const bruchProzent = (z, n) => `$${lt.texZahl((z / n) * 100)}\\,\\%$`;
  /** Prozent p als vollständig gekürzter Bruch (bei p > 100 als gemischte Zahl) */
  const prozentBruch = (p) => {
    const f = Number.isInteger(p) ? 1 : 10;
    return `$${lt.bruchTex(p * f, 100 * f, true)}$`;
  };
  const fr = (z, n) => `$\\dfrac{${z}}{${n}}$`;

  // -------------------------------------------------------------- Station 1, Aufgabe 4: Tabelle
  // Je Spalte ist genau ein Wert gegeben; die anderen werden berechnet.
  const tabelle4 = [
    { gegeben: 'bruch', z: 1, n: 100 },
    { gegeben: 'dez', x: 0.1 },
    { gegeben: 'proz', x: 0.25 },
    { gegeben: 'dez', x: 0.75 },
    { gegeben: 'bruch', z: 1, n: 5 },
    { gegeben: 'proz', x: 0.5 },
  ].map((s) => {
    const x = s.x !== undefined ? s.x : s.z / s.n;
    const [z, n] = s.z !== undefined ? [s.z, s.n] : lt.kuerze(Math.round(x * 100), 100);
    return { gegeben: s.gegeben, bruch: fr(z, n), dez: `$${lt.texZahl(x)}$`, proz: `$${lt.texZahl(x * 100)}\\,\\%$` };
  });
  const tabelleHtml = (loesung) => {
    const zeile = (feld, name) =>
      `<tr><th>${name}</th>${tabelle4.map((s) => `<td>${loesung || s.gegeben === feld ? s[feld] : ''}</td>`).join('')}</tr>`;
    return `<table class="lt-tab">${zeile('bruch', 'Bruch')}${zeile('dez', 'Dezimalzahl')}${zeile('proz', 'Prozentangabe')}</table>`;
  };

  // -------------------------------------------------------------- Hilfekarten

  const H1 = `
<p>Die <span class="blau">Prozentschreibweise</span> ist eine Darstellung für Zahlen, die häufig für <span class="blau">Anteile</span> genutzt wird, um Vergleiche zu erleichtern.
Der Begriff Prozent kommt aus dem Italienischen (von <i>per cento</i>) und bedeutet „von Hundert“ oder „Hundertstel“.
Prozentangaben werden mit dem <span class="blau">Symbol %</span> gekennzeichnet, das für $\\frac{\\square}{100}$ steht.</p>

<h4>(1) <span class="blau">Brüche in Prozentschreibweise</span> umwandeln</h4>
<p>Ist der <span class="blau">Nenner eines Bruchs schon 100</span>, schreibt man einfach den Zähler vor das Prozentsymbol.</p>
<div class="bsp"><span>$\\frac{1}{100} = 1\\,\\%$</span><span>$\\frac{37}{100} = 37\\,\\%$</span><span>$\\frac{12{,}5}{100} = 12{,}5\\,\\%$</span></div>
<p>Ist der <span class="blau">Nenner nicht 100</span>, kann der Bruch aber auf Hundertstel erweitert oder gekürzt werden, erweitert oder kürzt man und geht dann wie oben vor.</p>
<div class="bsp"><span>$\\frac{3}{20} = \\frac{15}{100} = 15\\,\\%$</span><span>$\\frac{21}{30} = \\frac{7}{10} = \\frac{70}{100} = 70\\,\\%$</span><span>$\\frac{24}{800} = \\frac{3}{100} = 3\\,\\%$</span></div>
<p>Kann der <span class="blau">Bruch nicht auf den Nenner 100 gebracht werden</span>, wandelt man ihn erst in eine Dezimalzahl um und dann die Dezimalzahl in Prozent.</p>

<h4>(2) <span class="blau">Dezimalzahlen in Prozentschreibweise</span> umwandeln</h4>
<p>Man verschiebt das <span class="blau">Komma um zwei Stellen nach rechts</span> und ergänzt das %-Symbol. Dabei müssen eventuell Nullen ergänzt werden.</p>
<div class="bsp"><span>$1{,}3 = 1{,}30 = 130\\,\\%$</span><span>$0{,}174 = 17{,}4\\,\\%$</span><span>$7 = 7{,}00 = 700\\,\\%$</span></div>

<h4>(3) <span class="blau">Prozentschreibweise in Brüche</span> umwandeln</h4>
<p>Man schreibt die Zahl vor dem Prozentzeichen als Zähler eines Bruchs mit Nenner 100 und kürzt. Steht im Zähler eine Kommazahl, erweitert man so, dass kein Komma mehr vorkommt.</p>
<div class="bsp"><span>$2\\,\\% = \\frac{2}{100} = \\frac{1}{50}$</span><span>$17\\,\\% = \\frac{17}{100}$</span><span>$12{,}5\\,\\% = \\frac{12{,}5}{100} = \\frac{125}{1000} = \\frac{1}{8}$</span></div>

<h4>(4) <span class="blau">Prozentschreibweise in Dezimalzahlen</span> umwandeln</h4>
<p>Man verschiebt das <span class="blau">Komma um zwei Stellen nach links</span> und lässt das %-Symbol weg. Eventuell müssen Nullen ergänzt werden.</p>
<div class="bsp"><span>$7\\,\\% = 0{,}07$</span><span>$12{,}5\\,\\% = 0{,}125$</span><span>$0{,}4\\,\\% = 0{,}004$</span></div>`;

  const leer = '$\\phantom{000}$';
  const H3 = `
<p>Es gibt <span class="blau">drei Grundaufgaben der Prozentrechnung</span>: das Berechnen des <b>Prozentsatzes</b>, des <b>Prozentwertes</b> und des <b>Grundwertes</b>.
Hier wird gezeigt, wie man den <span class="rot-t">Prozentsatz</span> mit einer Dreisatztabelle berechnet.</p>
<p>In Hilfe 2 wurde gezeigt, dass die Zuordnungstabelle der Prozentrechnung so aussieht:</p>
<div class="bsp">${lt.tabelle({ kopf: ['Größe', 'Anteil in %'], zeilen: [['<span class="blau">Grundwert $G$</span>', '$100$'], ['<span class="gruen-t">Prozentwert $W$</span>', '$p$']] })}</div>
<p>Mit dieser Tabelle lassen sich alle Grundaufgaben mit dem Dreisatz lösen. Ist der <span class="rot-t">Prozentsatz</span> gesucht, sind Grundwert und Prozentwert gegeben:</p>
<p><b>gesucht:</b> <span class="rot-t">Prozentsatz $p\\,\\%$</span> &nbsp; <b>gegeben:</b> Grundwert $G$, Prozentwert $W$</p>
<p>Dann wird eine <b>1</b> als Zwischenzahl auf der Seite der <b>gegebenen</b> Größe eingefügt. Zur doppelten, dreifachen, … Größe gehört der doppelte, dreifache, … Anteil.
Die Zuordnung ist also <span class="blau">proportional</span>, und die Rechenpfeile sind auf beiden Seiten gleich:</p>
<div class="bsp">${lt.tabelle({ kopf: ['Größe', 'Anteil in %'], zeilen: [['Grundwert $G$', '$100$'], ['$1$', leer], ['Prozentwert $W$', '$\\boxed{\\;?\\;}$']], pfeile: [['$:G$', '$:G$'], ['$\\cdot W$', '$\\cdot W$']] })}</div>
<h4>Beispiel</h4>
<p><b>Aufgabe:</b> Von den 825 Schülerinnen und Schülern eines Gymnasiums waren 132 bei der Mathenacht. Wie viel Prozent haben teilgenommen?</p>
<p><b>gesucht:</b> Prozentsatz $p\\,\\%$ &nbsp; <b>gegeben:</b> $G = 825$, $W = 132$</p>
<div class="bsp">${lt.prozentDreisatz({ gesucht: 'p', G: 825, W: 132, groesse: 'Anzahl Personen' }).tabelle}</div>
<p><b>Tipp:</b> Rechne im Zwischenschritt mit Brüchen: $\\frac{100}{825}\\cdot 132 = \\frac{13\\,200}{825} = 16$.</p>
<p><b>Antwort:</b> Es haben 16 % der Schülerinnen und Schüler teilgenommen.</p>`;

  // -------------------------------------------------------------- Lerntheke

  UM.lerntheke = {
    titel: 'Lerntheke Prozentrechnung',
    untertitel: 'Klasse 7 · Stationen grün und gelb · Hilfekarten 1–6',
    autor: 'Uhlenbrauck',
    stand: '12/26',
    basisUrl: 'https://uhlenbrauck.github.io/uebungsmaterial/mathematik/klasse-7/lerntheke-prozentrechnung/',

    stationen: [
      {
        nr: 1, stufe: 'gruen', titel: 'Prozentschreibweise', hilfen: [1],
        aufgaben: [
          {
            titel: 'Brüche in Prozentschreibweise', auftrag: 'Schreibe in Prozentschreibweise.', spalten: 3, platz: 2,
            teile: [[3, 100], [19, 100], [50, 100], [78, 100], [99, 100], [113, 100]].map(([z, n]) => ({ a: fr(z, n), l: bruchProzent(z, n) })),
          },
          {
            titel: 'Prozentschreibweise in Bruch', auftrag: 'Schreibe als Bruch und kürze vollständig.', spalten: 3, platz: 3,
            tipp: 'Was bedeutet das Zeichen % als Bruch? Kürze danach so weit wie möglich.',
            teile: [1, 17, 40, 75, 95, 120].map((p) => ({ a: `$${p}\\,\\%$`, l: prozentBruch(p) })),
          },
          {
            titel: 'Brüche in Prozentschreibweise', auftrag: 'Schreibe in Prozentschreibweise.', spalten: 3, platz: 4,
            tipp: 'Kannst du den Bruch so erweitern oder kürzen, dass der Nenner 100 ist?',
            teile: [[1, 4], [9, 10], [6, 25], [18, 600], [18, 40], [7, 35]].map(([z, n]) => ({ a: fr(z, n), l: bruchProzent(z, n) })),
          },
          {
            titel: 'Bruch, Dezimalzahl und Prozent', auftrag: 'Vervollständige die Tabelle. Kürze die Brüche vollständig.', platz: 3,
            html: tabelleHtml(false), loesungHtml: tabelleHtml(true),
          },
        ],
      },
      {
        nr: 3, stufe: 'gruen', titel: 'Prozentsatz mit Dreisatz berechnen', hilfen: [2, 3],
        hinweis: 'Bearbeite alle Aufgaben dieser Station mit einer Dreisatztabelle.',
        aufgaben: [
          {
            titel: 'Prozentsatz mit Einheiten', auftrag: 'Berechne den Prozentsatz.', spalten: 4, platz: 9, loesungSpalten: 2,
            tipp: 'Welche Größe ist der Grundwert, also das Ganze (100 %)? Sie steht meist hinter „von“.',
            teile: [
              [7, 700, 'kg'], [6, 120, '€'], [10, 50, 'm'], [7, 280, '€'], [15, 75, 'g'], [3, 15, 'm²'], [15, 60, 'min'], [2, 16, 'Punkte', 'Punkten'],
            ].map(([W, G, e, e2]) => ({
              a: `${lt.zahl(W)} ${e} von ${lt.zahl(G)} ${e2 || e}`,
              ds: e === 'Punkte' ? { gesucht: 'p', G, W, groesse: 'Punkte' } : { gesucht: 'p', G, W, einheit: e, groesse: 'Größe' },
            })),
          },
          {
            titel: 'Schulkantine', platz: 4,
            html: '<p>Bei einer Umfrage an einer Schule geben 336 von 840 Schülerinnen und Schülern an, dass sie mit dem Essen der Schulkantine „sehr zufrieden“ sind. Berechne, wie viel Prozent das sind.</p>',
            teile: [{ bst: '', a: '', ds: { gesucht: 'p', G: 840, W: 336, groesse: 'Anzahl Personen' } }],
          },
          {
            titel: 'Fahrradhelm', platz: 6, loesungSpalten: 2,
            html: '<p>In Lenas Klasse sind 25 Kinder. 4 von ihnen fahren ohne Helm Fahrrad.</p>',
            tipp: 'Bei c): Wie viele Kinder fahren mit Helm?',
            teile: [
              { a: 'Gib den Anteil der Kinder in Lenas Klasse, die ohne Helm fahren, in Prozent an.', ds: { gesucht: 'p', G: 25, W: 4, groesse: 'Anzahl Kinder' } },
              {
                a: 'In der Zeitung steht: „Jedes fünfte Kind fährt ohne Fahrradhelm.“ Vergleiche mit dem Ergebnis aus a).',
                l: 'Jedes fünfte Kind sind $\\frac{1}{5} = \\frac{20}{100} = 20\\,\\%$. In Lenas Klasse fahren mit 16 % also etwas <b>weniger</b> Kinder ohne Helm als in der Zeitung angegeben.',
              },
              { a: 'Wie viel Prozent der Kinder in Lenas Klasse fahren mit Helm?', ds: { gesucht: 'p', G: 25, W: 21, groesse: 'Anzahl Kinder' }, l: '84 % der Kinder fahren mit Helm (21 von 25; auch: 100 % − 16 %).' },
            ],
          },
        ],
      },
    ],

    hilfen: [
      { nr: 1, titel: 'Wiederholung Prozentschreibweise', html: H1 },
      { nr: 3, titel: 'Dreisatz 1 – Prozentsatz berechnen', html: H3 },
    ],
  };
})(typeof window !== 'undefined' ? window : globalThis);
