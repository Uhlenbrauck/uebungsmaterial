/*
 * Lerntheke Prozentrechnung (Klasse 7) – Inhalt.
 * Stationen 1–12 mit Dreisatz (Hilfe 3–5), Stationen 13–14 mit Formeln (erst nach der Stunde mit AB 09, Hilfe 6).
 * Lösungen mit `ds` (Dreisatz) oder `fo` (Formel) werden aus den Zahlen der Aufgabe berechnet.
 * Der vermehrte und verminderte Grundwert ist ein eigenes, späteres Thema und kommt hier nicht vor.
 */
(function (global) {
  'use strict';
  const UM = global.UM;
  const lt = UM.lt;
  const z = lt.zahl;

  // -------------------------------------------------------------- Hilfsfunktionen

  const fr = (a, b) => `$\\dfrac{${a}}{${b}}$`;
  const proz = (x) => `$${lt.texZahl(x)}\\,\\%$`;
  /** Bruch a/b in Prozent (Ergebnistext) */
  const bruchProzent = (a, b) => proz((a / b) * 100);
  /** Prozent p als vollständig gekürzter Bruch (bei p > 100 als gemischte Zahl) */
  const prozentBruch = (p) => `$${lt.bruchTex(Number.isInteger(p) ? p : p * 10, Number.isInteger(p) ? 100 : 1000, true)}$`;
  /** Farben der Größen wie auf den Hilfekarten: Prozentsatz rot, Grundwert blau, Prozentwert grün */
  const KLASSE = { p: 'rot-t', G: 'blau', W: 'gruen-t' };
  const TEXFARBE = { p: '#e00000', G: '#2e74b5', W: '#00b050' };
  const f = (x, inhalt) => `<span class="${KLASSE[x]}">${inhalt}</span>`;
  /** farbige Variable in TeX */
  const c = (x, art) => `\\textcolor{${TEXFARBE[art || x]}}{${x}}`;
  const DREISATZ = 'Bearbeite alle Aufgaben dieser Station mit einer Dreisatztabelle.';
  const FORMELN = 'Benutze bei allen Aufgaben die Formeln.';
  const ROT = 'Rote Aufgaben sind schwierig. Rechne mit Dreisatz oder mit Formeln, wie du möchtest. Sprich vorher mit deiner Lehrkraft ab, ob du sie bearbeitest.';
  const runde2 = (x) => Math.round(x * 100) / 100;

  /** Tabelle mit Kopfspalte; zellen[zeile][spalte], leere Zellen = '' */
  const tabelle = (kopf, zellen, klasse) =>
    `<table class="lt-tab ${klasse || ''}">${kopf.map((k, i) => `<tr><th>${k}</th>${zellen[i].map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

  // -------------------------------------------------------------- Station 1, Aufgabe 4: Bruch – Dezimalzahl – Prozent
  const tab1 = [
    { gegeben: 0, a: 1, b: 100 }, { gegeben: 1, x: 0.1 }, { gegeben: 2, x: 0.25 },
    { gegeben: 1, x: 0.75 }, { gegeben: 0, a: 1, b: 5 }, { gegeben: 2, x: 0.5 },
  ].map((s) => {
    const x = s.x !== undefined ? s.x : s.a / s.b;
    const [a, b] = s.a !== undefined ? [s.a, s.b] : lt.kuerze(Math.round(x * 100), 100);
    return { gegeben: s.gegeben, werte: [fr(a, b), `$${lt.texZahl(x)}$`, proz(x * 100)] };
  });
  const tabelle1 = (loesung) =>
    tabelle(['Bruch', 'Dezimalzahl', 'Prozentangabe'], [0, 1, 2].map((k) => tab1.map((s) => (loesung || s.gegeben === k ? s.werte[k] : ''))));

  // -------------------------------------------------------------- Station 11, Aufgabe 1: G, W, p ergänzen
  const tab11 = [
    { W: 25, p: 50, e: '€' }, { G: 200, W: 150, e: 'kg' }, { G: 500, p: 80, e: '€' }, { W: 22, p: 10, e: 't' },
    { G: 200, p: 30, e: 'm' }, { W: 2500, p: 25, e: '€' }, { G: 1.5, p: 20, e: '€' },
  ].map((s) => {
    const G = s.G !== undefined ? s.G : (s.W / s.p) * 100;
    const W = s.W !== undefined ? s.W : (s.G * s.p) / 100;
    const p = s.p !== undefined ? s.p : (s.W / s.G) * 100;
    const geld = (x) => (s.e === '€' && !Number.isInteger(x) ? x.toFixed(2).replace('.', ',') : z(x));
    return { werte: [`${geld(G)} ${s.e}`, `${geld(W)} ${s.e}`, `${z(p)} %`], gegeben: [s.G !== undefined, s.W !== undefined, s.p !== undefined], G, W, p };
  });
  const tabelle11 = (loesung) =>
    `<table class="lt-tab lt-tab-mittig"><tr><th></th>${tab11.map((_, i) => `<th>${String.fromCharCode(97 + i)})</th>`).join('')}</tr>` +
    ['Grundwert $G$', 'Prozentwert $W$', 'Prozentsatz $p\\,\\%$'].map((k, r) =>
      `<tr><th>${k}</th>${tab11.map((t) => `<td>${t.gegeben[r] ? t.werte[r] : loesung ? `<b>${t.werte[r]}</b>` : ''}</td>`).join('')}</tr>`).join('') +
    '</table>';

  // -------------------------------------------------------------- Station 8: Schuhpreise
  const schuhe = [
    ['Büro', 'Herrenschuh', 49.95, 34.99], ['Sport', 'Trainingsschuh', 48.99, 42.49], ['Berg', 'Wanderschuh', 97.99, 59.99],
    ['Party', 'High Heels', 79.99, 58.95], ['Bequem', 'Sneaker', 38.95, 28.99], ['Elegant', 'Plateausandale', 19.95, 14.39],
  ];
  const euro = (x) => x.toFixed(2).replace('.', ',') + ' €';
  const schuhTabelle = tabelle(['Schuh', 'alter Preis', 'neuer Preis'], [
    schuhe.map((s) => `${s[0]}<br><small>${s[1]}</small>`), schuhe.map((s) => euro(s[2])), schuhe.map((s) => euro(s[3])),
  ], 'lt-tab-mittig');

  // -------------------------------------------------------------- Hilfekarten

  const H1 = `
<p>Die <span class="blau">Prozentschreibweise</span> ist eine Darstellung für Zahlen, die häufig für <span class="blau">Anteile</span> genutzt wird, um Vergleiche zu erleichtern.
Der Begriff Prozent kommt aus dem Italienischen (von <i>per cento</i>) und bedeutet „von Hundert“ oder „Hundertstel“.
Prozentangaben werden mit dem <span class="blau">Symbol %</span> gekennzeichnet, das für $\\frac{\\square}{100}$ steht.</p>
<h4>(1) <span class="blau">Brüche in Prozentschreibweise</span> umwandeln</h4>
<p>Ist der <span class="blau">Nenner eines Bruchs schon 100</span>, schreibt man einfach den Zähler vor das Prozentsymbol.</p>
<div class="bsp"><span>$\\frac{1}{100} = 1\\,\\%$</span><span>$\\frac{37}{100} = 37\\,\\%$</span><span>$\\frac{12{,}5}{100} = 12{,}5\\,\\%$</span></div>
<p>Ist der <span class="blau">Nenner nicht 100</span>, erweitert oder kürzt man den Bruch auf Hundertstel und geht dann wie oben vor.</p>
<div class="bsp"><span>$\\frac{3}{20} = \\frac{15}{100} = 15\\,\\%$</span><span>$\\frac{21}{30} = \\frac{7}{10} = \\frac{70}{100} = 70\\,\\%$</span><span>$\\frac{24}{800} = \\frac{3}{100} = 3\\,\\%$</span></div>
<p>Kann der <span class="blau">Bruch nicht auf den Nenner 100 gebracht werden</span>, teilt man den Zähler durch den Nenner und wandelt die Dezimalzahl wie in (2) in Prozent um. Achte bei periodischen Dezimalzahlen darauf, welche Ziffern sich wiederholen.</p>
<div class="bsp"><span>$\\frac{3}{8} = 3 : 8 = 0{,}375 = 37{,}5\\,\\%$</span><span>$\\frac{1}{3} = 0{,}\\overline{3} = 33{,}\\overline{3}\\,\\%$</span></div>
<h4>(2) <span class="blau">Dezimalzahlen in Prozentschreibweise</span> umwandeln</h4>
<p>Man verschiebt das <span class="blau">Komma um zwei Stellen nach rechts</span> und ergänzt das %-Symbol. Dabei müssen eventuell Nullen ergänzt werden.</p>
<div class="bsp"><span>$1{,}3 = 1{,}30 = 130\\,\\%$</span><span>$0{,}174 = 17{,}4\\,\\%$</span><span>$7 = 7{,}00 = 700\\,\\%$</span></div>
<h4>(3) <span class="blau">Prozentschreibweise in Brüche</span> umwandeln</h4>
<p>Man schreibt die Zahl vor dem Prozentzeichen als Zähler eines Bruchs mit Nenner 100 und kürzt. Steht im Zähler eine Kommazahl, erweitert man so, dass kein Komma mehr vorkommt.</p>
<div class="bsp"><span>$2\\,\\% = \\frac{2}{100} = \\frac{1}{50}$</span><span>$17\\,\\% = \\frac{17}{100}$</span><span>$120\\,\\% = \\frac{120}{100} = \\frac{6}{5} = 1\\frac{1}{5}$</span><span>$12{,}5\\,\\% = \\frac{12{,}5}{100} = \\frac{125}{1000} = \\frac{1}{8}$</span></div>
<h4>(4) <span class="blau">Prozentschreibweise in Dezimalzahlen</span> umwandeln</h4>
<p>Man verschiebt das <span class="blau">Komma um zwei Stellen nach links</span> und lässt das %-Symbol weg. Eventuell müssen Nullen ergänzt werden.</p>
<div class="bsp"><span>$7\\,\\% = 0{,}07$</span><span>$12{,}5\\,\\% = 0{,}125$</span><span>$0{,}4\\,\\% = 0{,}004$</span></div>`;

  const H2 = `
<p>In der <b>Prozentrechnung</b> rechnet man mit Größen, die sich auf <b>Prozentangaben</b> beziehen. Sie hängt eng mit der <b>Bruchrechnung</b> und mit <b>Zuordnungen</b> zusammen.</p>
<h4>(1) Ausdrucksweisen in der Bruchrechnung</h4>
<p>Die wichtigen Begriffe der Bruchrechnung sind <span class="rot-t">Anteil</span>, <span class="blau">Ganzes</span> und <span class="gruen-t">Teil</span> (des Ganzen).</p>
<div class="bsp"><span><span class="rot-t">$\\frac{3}{4}$</span> von <span class="blau">28 Kindern</span> sind <span class="gruen-t">21 Kinder</span>.</span></div>
<h4>(2) Ausdrucksweisen in der Prozentrechnung</h4>
<p>In der Prozentrechnung heißen diese Größen <span class="rot-t">Prozentsatz</span>, <span class="blau">Grundwert</span> und <span class="gruen-t">Prozentwert</span>.</p>
<div class="bsp"><span><span class="rot-t">75 %</span> von <span class="blau">28 Kindern</span> sind <span class="gruen-t">21 Kinder</span>.</span></div>
<p>Statt beliebiger Brüche benutzt man nur Hundertstel: Prozentrechnung ist Bruchrechnung mit dem Nenner 100.</p>
<h4>(3) Abkürzungen</h4>
<div class="bsp">${tabelle(['Begriff', 'Abkürzung'], [['<span class="rot-t">Prozentsatz</span>', '<span class="blau">Grundwert</span>', '<span class="gruen-t">Prozentwert</span>'], ['$p\\,\\%$', '$G$', '$W$']])}</div>
<h4>(4) Prozentrechnung als Zuordnung</h4>
<p>Man kann jeder Größe ihren Anteil in Prozent zuordnen. Dem <span class="blau">Grundwert</span> ist immer der Anteil 100 % zugeordnet, dem <span class="gruen-t">Prozentwert</span> der <span class="rot-t">Prozentsatz</span>.</p>
<div class="bsp">${lt.tabelle({ kopf: ['Anzahl Kinder', 'Anteil in %'], zeilen: [[f('G', '$28$'), '$100$'], [f('W', '$21$'), f('p', '$75$')]] })}${lt.tabelle({ kopf: ['Größe', 'Anteil in %'], zeilen: [['<span class="blau">Grundwert $G$</span>', '$100$'], ['<span class="gruen-t">Prozentwert $W$</span>', '<span class="rot-t">$p$</span>']] })}</div>
<h4>(5) Veränderungen in Prozent</h4>
<p>Fragt man, <b>um wie viel Prozent</b> sich etwas verändert hat, ist der <span class="blau">alte Wert der Grundwert</span> und die <span class="gruen-t">Änderung der Prozentwert</span>.</p>
<div class="bsp"><span>Preis vorher 50 ct, jetzt 55 ct: &nbsp;<span class="blau">$G = 50\\,\\text{ct}$</span>, <span class="gruen-t">$W = 5\\,\\text{ct}$</span></span></div>
<h4>Zusammenfassung</h4>
<div class="bsp">${tabelle(['Bruchrechnung', 'Prozentrechnung'], [['<span class="rot-t">Anteil</span>', '<span class="blau">Ganzes</span>', '<span class="gruen-t">Teil</span>'], ['<span class="rot-t">Prozentsatz</span>', '<span class="blau">Grundwert</span>', '<span class="gruen-t">Prozentwert</span>']])}</div>`;

  /** Hilfekarten 3–5: Grundaufgabe mit Dreisatz */
  const leer = '$\\phantom{000}$';
  const frage = '$\\boxed{\\;?\\;}$';
  function hilfeDreisatz(gesucht) {
    const name = { p: 'Prozentsatz', W: 'Prozentwert', G: 'Grundwert' }[gesucht];
    const kurz = { p: f('p', 'Prozentsatz $p\\,\\%$'), W: f('W', 'Prozentwert $W$'), G: f('G', 'Grundwert $G$') };
    const gegeben = ['G', 'W', 'p'].filter((x) => x !== gesucht).map((x) => kurz[x]).join(', ');
    const k = ['Größe', 'Anteil in %'];
    const allg = {
      p: { zeilen: [[kurz.G, '$100$'], ['$1$', leer], [kurz.W, f('p', frage)]], pfeile: [[`$:${c('G')}$`, `$:${c('G')}$`], [`$\\cdot ${c('W')}$`, `$\\cdot ${c('W')}$`]] },
      W: { zeilen: [[kurz.G, '$100$'], [leer, '$1$'], [f('W', frage), f('p', '$p$')]], pfeile: [['$:100$', '$:100$'], [`$\\cdot ${c('p')}$`, `$\\cdot ${c('p')}$`]] },
      G: { zeilen: [[kurz.W, f('p', '$p$')], [leer, '$1$'], [f('G', frage), '$100$']], pfeile: [[`$:${c('p')}$`, `$:${c('p')}$`], ['$\\cdot 100$', '$\\cdot 100$']] },
    }[gesucht];
    const bsp = {
      p: { text: 'Von den 825 Schülerinnen und Schülern eines Gymnasiums waren 132 bei der Mathenacht. Wie viel Prozent haben teilgenommen?', geg: `${f('G', '$G = 825$')}, ${f('W', '$W = 132$')}`, ds: { gesucht: 'p', G: 825, W: 132, groesse: 'Anzahl Personen', farbig: true }, tipp: `Rechne im Zwischenschritt mit Brüchen: $\\frac{100}{${c('825', 'G')}}\\cdot ${c('132', 'W')} = \\frac{13\\,200}{825} = ${c('16', 'p')}$.`, antwort: 'Es haben 16 % der Schülerinnen und Schüler teilgenommen.' },
      W: { text: 'Bei der Planung rechnet man damit, dass von den 825 Schülerinnen und Schülern 12 % an der Mathenacht teilnehmen. Mit wie vielen Personen wird gerechnet?', geg: `${f('G', '$G = 825$')}, ${f('p', '$p = 12$')}`, ds: { gesucht: 'W', G: 825, p: 12, groesse: 'Anzahl Personen', farbig: true }, tipp: `Rechne im Zwischenschritt mit Brüchen: $\\frac{${c('825', 'G')}}{100}\\cdot ${c('12', 'p')} = \\frac{9\\,900}{100} = ${c('99', 'W')}$.`, antwort: 'Es wird mit 99 Personen gerechnet.' },
      G: { text: 'An einer anderen Schule haben 6 % an der Mathenacht teilgenommen. Die Zeitung berichtet von 54 Teilnehmenden. Wie viele Schülerinnen und Schüler hat die Schule?', geg: `${f('W', '$W = 54$')}, ${f('p', '$p = 6$')}`, ds: { gesucht: 'G', W: 54, p: 6, groesse: 'Anzahl Personen', farbig: true }, tipp: `Rechne im Zwischenschritt mit Brüchen: $\\frac{${c('54', 'W')}}{${c('6', 'p')}}\\cdot 100 = ${c('900', 'G')}$.`, antwort: 'Die Schule hat 900 Schülerinnen und Schüler.' },
    }[gesucht];
    return `
<p>Es gibt <b>drei Grundaufgaben der Prozentrechnung</b>: das Berechnen des ${f('p', 'Prozentsatzes')}, des ${f('W', 'Prozentwertes')} und des ${f('G', 'Grundwertes')}.
Hier wird gezeigt, wie man den ${f(gesucht, name)} mit einer Dreisatztabelle berechnet.</p>
<p>In Hilfe 2 wurde gezeigt, dass die Zuordnungstabelle der Prozentrechnung so aussieht:</p>
<div class="bsp">${lt.tabelle({ kopf: k, zeilen: [[kurz.G, '$100$'], [kurz.W, f('p', '$p$')]] })}</div>
<p><b>gesucht:</b> ${kurz[gesucht]} &nbsp; <b>gegeben:</b> ${gegeben}</p>
<p>Man beginnt mit der Zeile, in der beide Werte bekannt sind. Dann wird eine <b>1</b> als Zwischenzahl auf der Seite der <b>gegebenen</b> Größe eingefügt.
Zur doppelten, dreifachen, … Größe gehört der doppelte, dreifache, … Anteil. Die Zuordnung ist also <b>proportional</b>, und die Rechenpfeile sind auf beiden Seiten gleich:</p>
<div class="bsp">${lt.tabelle({ kopf: k, zeilen: allg.zeilen, pfeile: allg.pfeile })}</div>
<h4>Beispiel</h4>
<p><b>Aufgabe:</b> ${bsp.text}</p>
<p><b>gesucht:</b> ${kurz[gesucht]} &nbsp; <b>gegeben:</b> ${bsp.geg}</p>
<div class="bsp">${lt.prozentDreisatz(bsp.ds).tabelle}</div>
<p><b>Tipp:</b> ${bsp.tipp}</p>
<p><b>Antwort:</b> ${bsp.antwort}</p>`;
  }

  const H6 = `
<p>Es gibt <b>drei Formeln der Prozentrechnung</b>: für den ${f('p', 'Prozentsatz')}, den ${f('W', 'Prozentwert')} und den ${f('G', 'Grundwert')}. Du hast sie aus der Dreisatztabelle hergeleitet.</p>
<p><b>Vorgehen:</b> 1. Finde heraus, welche Größe gesucht und welche gegeben sind. 2. Notiere die passende Formel. 3. Setze die gegebenen Werte ein. 4. Berechne das Ergebnis und notiere eine Antwort.</p>
<p><b>Beachte:</b> In den Formeln steht $${c('p')}$ für die Zahl <b>vor</b> dem Prozentzeichen. Beim Einsetzen steht also nie ein Prozentzeichen; im Ergebnis für $${c('p')}$ musst du es wieder ergänzen.</p>
<div class="lt-block"><h4>(1) <span class="rot-t">Prozentsatz</span> berechnen</h4>
<p><b>Beispiel:</b> Wie viel Prozent sind 15 € von 75 €?</p>
<div class="bsp"><span>Ges.: $${c('p')}$; geg.: $${c('W')} = ${c('15', 'W')}\\,€$, $${c('G')} = ${c('75', 'G')}\\,€$</span><span>$${c('p')} = \\dfrac{${c('W')}}{${c('G')}}\\cdot 100 = \\dfrac{${c('15', 'W')}}{${c('75', 'G')}}\\cdot 100 = ${c('20', 'p')}$</span></div>
<p>Antwort: 15 € sind 20 % von 75 €.</p>
</div><div class="lt-block"><h4>(2) <span class="gruen-t">Prozentwert</span> berechnen</h4>
<p><b>Beispiel:</b> Berechne 19 % von 2517 g.</p>
<div class="bsp"><span>Ges.: $${c('W')}$; geg.: $${c('p')} = ${c('19', 'p')}$, $${c('G')} = ${c('2517', 'G')}\\,\\text{g}$</span><span>$${c('W')} = ${c('G')}\\cdot\\dfrac{${c('p')}}{100} = ${c('2517', 'G')}\\cdot\\dfrac{${c('19', 'p')}}{100} = ${c('478{,}23', 'W')}\\,\\text{g}$</span></div>
<p>Antwort: 19 % von 2517 g sind 478,23 g.</p>
</div><div class="lt-block"><h4>(3) <span class="blau">Grundwert</span> berechnen</h4>
<p><b>Beispiel:</b> Auf einer Fähre fahren 304 Personen mit. Damit ist sie zu 76 % belegt. Wie viele Personen kann die Fähre höchstens befördern?</p>
<div class="bsp"><span>Ges.: $${c('G')}$; geg.: $${c('W')} = ${c('304', 'W')}$, $${c('p')} = ${c('76', 'p')}$</span><span>$${c('G')} = \\dfrac{${c('W')}}{${c('p')}}\\cdot 100 = \\dfrac{${c('304', 'W')}}{${c('76', 'p')}}\\cdot 100 = ${c('400', 'G')}$</span></div>
<p>Antwort: Die Fähre kann höchstens 400 Personen befördern.</p></div>`;

  // -------------------------------------------------------------- Lerntheke

  UM.lerntheke = {
    titel: 'Lerntheke Prozentrechnung',
    untertitel: 'Klasse 7 · Stationen grün, gelb und rot · Hilfekarten 1–6',
    autor: 'Uhlenbrauck',
    stand: '12/26',
    basisUrl: 'https://uhlenbrauck.github.io/uebungsmaterial/mathematik/klasse-7/lerntheke-prozentrechnung/',
    regeln: [
      'Es gibt <b>grüne</b>, <b>gelbe</b> und <b>rote</b> Stationen. Grün und Gelb sind wichtig für die Klassenarbeit. Rote Stationen sind schwierig und werden nach Absprache mit deiner Lehrkraft bearbeitet.',
      'Du wählst selbst, welche Station du als Nächstes bearbeitest. Die Stationen 13 und 14 kommen erst nach der Stunde zu den Formeln dran.',
      'Arbeite mit einer Partnerin oder einem Partner. Wenn ihr nicht weiterkommt: erst gemeinsam überlegen, dann die passende Hilfekarte, dann die Lehrkraft fragen.',
      'Die Lösungen findest du über den QR-Code oder den Link auf jedem Stationsblatt. Kontrolliere jede Station, berichtige Fehler und hake sie hier ab.',
    ],
    abschnitte: {
      1: 'Grundlagen und Dreisatz',
      13: 'Formeln – erst nach der Stunde zu den Formeln',
      15: 'Rote Stationen – nach Absprache',
    },

    stationen: [
      // ============================================================ grün
      {
        nr: 1, stufe: 'gruen', titel: 'Prozentschreibweise', hilfen: [1],
        aufgaben: [
          {
            titel: 'Brüche in Prozentschreibweise', auftrag: 'Schreibe in Prozentschreibweise.', spalten: 3, platz: 2,
            teile: [[3, 100], [19, 100], [50, 100], [78, 100], [99, 100], [113, 100]].map(([a, b]) => ({ a: fr(a, b), l: bruchProzent(a, b) })),
          },
          {
            titel: 'Prozentschreibweise in Bruch', auftrag: 'Schreibe als Bruch und kürze vollständig.', spalten: 3, platz: 3,
            tipp: 'Was bedeutet das Zeichen % als Bruch? Kürze danach so weit wie möglich.',
            teile: [1, 17, 40, 75, 95, 120].map((p) => ({ a: proz(p), l: prozentBruch(p) })),
          },
          {
            titel: 'Brüche erweitern oder kürzen', auftrag: 'Schreibe in Prozentschreibweise.', spalten: 3, platz: 4,
            tipp: 'Kannst du den Bruch so erweitern oder kürzen, dass der Nenner 100 ist?',
            teile: [[1, 4], [9, 10], [6, 25], [18, 600], [18, 40], [7, 35]].map(([a, b]) => ({ a: fr(a, b), l: bruchProzent(a, b) })),
          },
          {
            titel: 'Bruch, Dezimalzahl und Prozent', auftrag: 'Vervollständige die Tabelle. Kürze die Brüche vollständig.', platz: 3,
            html: tabelle1(false), loesungHtml: tabelle1(true),
          },
        ],
      },
      {
        nr: 2, stufe: 'gruen', titel: 'Grundbegriffe der Prozentrechnung', hilfen: [2],
        aufgaben: [
          {
            titel: 'Zwei Größen erkennen', auftrag: 'Gib an, welche zwei Größen der Prozentrechnung gegeben sind (Grundwert $G$, Prozentwert $W$ oder Prozentsatz $p\\,\\%$).', spalten: 2, platz: 4,
            tipp: 'Das Ganze ist der Grundwert. Er steht oft hinter „von“.',
            teile: [
              { a: '10 % von 400 €', l: '$G = 400\\,€$, $p\\,\\% = 10\\,\\%$' },
              { a: '20 € von 400 €', l: '$G = 400\\,€$, $W = 20\\,€$' },
              { a: 'Von 5 € Taschengeld spart Celine 20 %.', l: '$G = 5\\,€$, $p\\,\\% = 20\\,\\%$' },
              { a: '60 kg entsprechen 25 %.', l: '$W = 60\\,\\text{kg}$, $p\\,\\% = 25\\,\\%$' },
              { a: '50 % entsprechen 150 m.', l: '$W = 150\\,\\text{m}$, $p\\,\\% = 50\\,\\%$' },
              { a: '6 der 30 Tore warf Erik.', l: '$G = 30$ Tore, $W = 6$ Tore' },
            ],
          },
          {
            titel: 'Drei Größen erkennen', auftrag: 'Gib den Grundwert, den Prozentwert und den Prozentsatz an.', platz: 5,
            teile: [
              { a: 'Von 750 Schülerinnen und Schülern fahren 60 % mit dem Bus. Das sind 450 Personen.', l: '$G = 750$ Personen, $W = 450$ Personen, $p\\,\\% = 60\\,\\%$' },
              { a: '30 Kinder im Sportverein spielen Fußball. Das sind 75 % aller 40 Kinder im Verein.', l: '$G = 40$ Kinder, $W = 30$ Kinder, $p\\,\\% = 75\\,\\%$' },
              { a: 'Beim Einkauf erhält Henry eine Gutschrift von 8 €. Das sind 5 % des Einkaufs von 160 €.', l: '$G = 160\\,€$, $W = 8\\,€$, $p\\,\\% = 5\\,\\%$' },
              { a: 'Pilze haben nach dem Trocknen nur noch etwa 20 % ihrer ursprünglichen Masse. Für 500 g Trockenpilze braucht man daher etwa 2,5 kg frische Pilze.', l: '$G = 2{,}5\\,\\text{kg}$, $W = 500\\,\\text{g}$, $p\\,\\% = 20\\,\\%$' },
            ],
          },
        ],
      },
      {
        nr: 3, stufe: 'gruen', titel: 'Prozentsatz mit Dreisatz berechnen', hilfen: [2, 3], hinweis: DREISATZ,
        aufgaben: [
          {
            titel: 'Prozentsatz mit Einheiten', auftrag: 'Berechne den Prozentsatz.', spalten: 4, platz: 9,
            tipp: 'Welche Größe ist der Grundwert, also das Ganze (100 %)? Sie steht hinter „von“.',
            teile: [
              [7, 700, 'kg'], [6, 120, '€'], [10, 50, 'm'], [7, 280, '€'], [15, 75, 'g'], [3, 15, 'm²'], [15, 60, 'min'], [2, 16, 'Punkte', 'Punkten'],
            ].map(([W, G, e, e2]) => ({
              a: `${z(W)} ${e} von ${z(G)} ${e2 || e}`,
              ds: e === 'Punkte' ? { gesucht: 'p', G, W, groesse: 'Punkte' } : { gesucht: 'p', G, W, einheit: e, groesse: 'Größe' },
            })),
          },
          {
            titel: 'Schulkantine', platz: 4,
            html: '<p>Bei einer Umfrage an einer Schule geben 336 von 840 Schülerinnen und Schülern an, dass sie mit dem Essen der Schulkantine „sehr zufrieden“ sind. Berechne, wie viel Prozent das sind.</p>',
            teile: [{ bst: '', a: '', ds: { gesucht: 'p', G: 840, W: 336, groesse: 'Anzahl Personen' } }],
          },
          {
            titel: 'Fahrradhelm', platz: 6,
            html: '<p>In Lenas Klasse sind 25 Kinder. 4 von ihnen fahren ohne Helm Fahrrad.</p>',
            tipp: 'Bei c): Wie viele Kinder fahren mit Helm?',
            teile: [
              { a: 'Gib den Anteil der Kinder in Lenas Klasse, die ohne Helm fahren, in Prozent an.', ds: { gesucht: 'p', G: 25, W: 4, groesse: 'Anzahl Kinder' } },
              { a: 'In der Zeitung steht: „Jedes fünfte Kind fährt ohne Fahrradhelm.“ Vergleiche mit dem Ergebnis aus a).', l: 'Jedes fünfte Kind sind $\\frac{1}{5} = \\frac{20}{100} = 20\\,\\%$. In Lenas Klasse fahren mit 16 % also etwas <b>weniger</b> Kinder ohne Helm als in der Zeitung angegeben.' },
              { a: 'Wie viel Prozent der Kinder in Lenas Klasse fahren mit Helm?', ds: { gesucht: 'p', G: 25, W: 21, groesse: 'Anzahl Kinder' }, l: '84 % der Kinder fahren mit Helm (21 von 25 Kindern; auch: 100 % − 16 %).' },
            ],
          },
        ],
      },
      {
        nr: 4, stufe: 'gruen', titel: 'Prozentwert mit Dreisatz berechnen', hilfen: [2, 4], hinweis: DREISATZ,
        aufgaben: [
          {
            titel: 'Prozentwert mit Einheiten', auftrag: 'Berechne den Prozentwert.', spalten: 4, platz: 9,
            tipp: 'Zum Grundwert gehören 100 %. Welche Zwischenzeile brauchst du?',
            teile: [[6, 700, 'kg'], [5, 140, '€'], [10, 80, 'm'], [7, 150, 'g'], [12, 250, '€'], [19, 1000, 'm'], [120, 200, 'g'], [15, 180, 'ℓ']]
              .map(([p, G, e]) => ({ a: `${z(p)} % von ${z(G)} ${e}`, ds: { gesucht: 'W', G, p, einheit: e, groesse: 'Größe' } })),
          },
          {
            titel: 'Sport in der Klasse', platz: 4,
            html: '<p>60 % der 30 Kinder einer Klasse sind in einem Sportverein. Berechne, wie viele Kinder das sind.</p>',
            teile: [{ bst: '', a: '', ds: { gesucht: 'W', G: 30, p: 60, groesse: 'Anzahl Kinder' }, l: '18 Kinder sind in einem Sportverein.' }],
          },
          {
            titel: 'Nährstoffe', platz: 6,
            html: '<p>Nuss-Nougat-Creme besteht zu 45 % aus Fett, zu 20 % aus Zucker und zu 15 % aus Eiweiß. Berechne, wie viel Gramm der einzelnen Nährstoffe ein 400-g-Glas enthält.</p>',
            teile: [
              { bst: 'Fett:', a: '', ds: { gesucht: 'W', G: 400, p: 45, einheit: 'g', groesse: 'Masse' } },
              { bst: 'Zucker:', a: '', ds: { gesucht: 'W', G: 400, p: 20, einheit: 'g', groesse: 'Masse' } },
              { bst: 'Eiweiß:', a: '', ds: { gesucht: 'W', G: 400, p: 15, einheit: 'g', groesse: 'Masse' } },
            ],
          },
          {
            titel: 'Punkte in der Klassenarbeit', platz: 4,
            html: '<p>In einer Klassenarbeit gab es 40 Punkte. Für eine 2 musste man 80 % der Punkte erreichen. Berechne, ab welcher Punktzahl es eine 2 gab.</p>',
            teile: [{ bst: '', a: '', ds: { gesucht: 'W', G: 40, p: 80, groesse: 'Punkte' }, l: 'Ab 32 Punkten gab es eine 2.' }],
          },
        ],
      },
      {
        nr: 5, stufe: 'gruen', titel: 'Grundwert mit Dreisatz berechnen', hilfen: [2, 5], hinweis: DREISATZ,
        aufgaben: [
          {
            titel: 'Grundwert mit Einheiten', auftrag: 'Berechne den Grundwert.', spalten: 2, platz: 9,
            tipp: 'Gegeben sind Prozentwert und Prozentsatz. Zu welcher Zahl in der rechten Spalte willst du kommen?',
            teile: [[24, 30, 'kg', 'sind'], [45, 15, 'm', 'entsprechen'], [18, 40, '€', 'sind'], [7, 2, 'cm', 'sind'], [66, 110, 'min', 'entsprechen'], [4.5, 9, 'ℓ', 'sind']]
              .map(([W, p, e, v]) => ({ a: `${z(W)} ${e} ${v} ${z(p)} % des Grundwerts.`, ds: { gesucht: 'G', W, p, einheit: e, groesse: 'Größe' } })),
          },
          {
            titel: 'Antwortsätze', auftrag: 'Berechne den Grundwert und formuliere einen Antwortsatz.', platz: 8,
            teile: [
              { a: 'Eine Garage mit einer Fläche von 38 m² nimmt 12,5 % eines Grundstücks ein. Wie groß ist das Grundstück?', ds: { gesucht: 'G', W: 38, p: 12.5, einheit: 'm²', groesse: 'Fläche' }, l: 'Das Grundstück ist 304 m² groß.' },
              { a: '180 m² eines Grundstücks bleiben als Wildwiese für Bienen stehen. Das sind 30 % der Grundstücksfläche. Wie groß ist das Grundstück?', ds: { gesucht: 'G', W: 180, p: 30, einheit: 'm²', groesse: 'Fläche' }, l: 'Das Grundstück ist 600 m² groß.' },
              { a: 'Liam hat 2,55 € ausgegeben. Das sind 15 % seines Taschengelds. Wie viel Taschengeld bekommt Liam?', ds: { gesucht: 'G', W: 2.55, p: 15, einheit: '€', groesse: 'Geld' }, l: 'Liam bekommt 17 € Taschengeld.' },
            ],
          },
          {
            titel: 'Klassenfahrt', platz: 4,
            html: '<p>21 Kinder fahren mit auf die Klassenfahrt. Das sind 75 % der Klasse. Wie viele Kinder hat die Klasse?</p>',
            teile: [{ bst: '', a: '', ds: { gesucht: 'G', W: 21, p: 75, groesse: 'Anzahl Kinder' }, l: 'Die Klasse hat 28 Kinder.' }],
          },
        ],
      },
      // ============================================================ gelb
      {
        nr: 6, stufe: 'gelb', titel: 'Prozentschreibweise', hilfen: [1],
        aufgaben: [
          {
            titel: 'Dezimalzahl in Prozent', auftrag: 'Schreibe in Prozentschreibweise.', spalten: 3, platz: 3,
            teile: [0.04, 0.35, 0.27, 0.97, 0.004, 2.34].map((x) => ({ a: `$${lt.texZahl(x)}$`, l: proz(x * 100) })),
          },
          {
            titel: 'Prozent in Dezimalzahl', auftrag: 'Schreibe als Dezimalzahl.', spalten: 3, platz: 3,
            teile: [47, 38.5, 2, 0.3, 120, 236.75].map((p) => ({ a: proz(p), l: `$${lt.texZahl(p / 100)}$` })),
          },
          {
            titel: 'Periodische Dezimalzahlen', auftrag: 'Wandle die Brüche mit dem Taschenrechner in (periodische) Dezimalzahlen um und schreibe sie in Prozentschreibweise.', spalten: 4, platz: 6,
            tipp: 'Achte darauf, welche Ziffern sich wiederholen. Beim Umwandeln in Prozent verschiebt sich das Komma, die Periode kann sich dabei ändern.',
            teile: [
              [1, 3, '0{,}\\overline{3}', '33{,}\\overline{3}'], [4, 9, '0{,}\\overline{4}', '44{,}\\overline{4}'], [3, 11, '0{,}\\overline{27}', '27{,}\\overline{27}'],
              [7, 12, '0{,}58\\overline{3}', '58{,}\\overline{3}'], [19, 15, '1{,}2\\overline{6}', '126{,}\\overline{6}'], [16, 33, '0{,}\\overline{48}', '48{,}\\overline{48}'],
              [2, 7, '0{,}\\overline{285714}', '28{,}\\overline{571428}'], [5, 7, '0{,}\\overline{714285}', '71{,}\\overline{428571}'],
            ].map(([a, b, d, p]) => ({ a: fr(a, b), l: `$${d} = ${p}\\,\\%$`, periodisch: { a, b, d, p } })),
          },
        ],
      },
      {
        nr: 7, stufe: 'gelb', titel: 'Grundbegriffe der Prozentrechnung', hilfen: [2],
        aufgaben: [
          {
            titel: 'Schätzen', auftrag: 'Gib an, welche beiden Größen gegeben sind. Schätze die dritte Größe und erläutere dein Vorgehen.', spalten: 2, platz: 6,
            tipp: 'Runde die Zahlen so, dass du im Kopf rechnen kannst, z. B. 9,31 % ≈ 10 %.',
            teile: [
              { a: '9,31 % von 489 €', l: '$G = 489\\,€$, $p\\,\\% = 9{,}31\\,\\%$; $W \\approx 46\\,€$ (10 % von 490 € sind 49 €, also etwas weniger)' },
              { a: '99 € von 410 €', l: '$G = 410\\,€$, $W = 99\\,€$; $p\\,\\% \\approx 24\\,\\%$ (100 € von 400 € sind 25 %)' },
              { a: '54 km entsprechen 18 %.', l: '$W = 54\\,\\text{km}$, $p\\,\\% = 18\\,\\%$; $G \\approx 300\\,\\text{km}$ (1 % sind 3 km)' },
              { a: '162 kg entsprechen 34,9 %.', l: '$W = 162\\,\\text{kg}$, $p\\,\\% = 34{,}9\\,\\%$; $G \\approx 464\\,\\text{kg}$ (35 % ≈ 160 kg, also 1 % ≈ 4,6 kg)' },
              { a: '67,5 % von 289 kg', l: '$G = 289\\,\\text{kg}$, $p\\,\\% = 67{,}5\\,\\%$; $W \\approx 195\\,\\text{kg}$ (etwa $\\frac{2}{3}$ von 290 kg)' },
              { a: '76 Eier von 146 Eiern', l: '$G = 146$ Eier, $W = 76$ Eier; $p\\,\\% \\approx 52\\,\\%$ (etwas mehr als die Hälfte)' },
            ],
          },
          {
            titel: 'Mehr als 100 %?', platz: 4,
            html: '<p>Elias behauptet: „Ich bekomme jetzt viel mehr Taschengeld: 150 % im Vergleich zum Vormonat!“ Lena entgegnet: „So ein Quatsch. Mehr als 100 % geht nicht.“ Nimm Stellung.</p>',
            loesungHtml: '<p>Lena hat nicht recht. Bei einem Prozentsatz von 150 % ist der Prozentwert größer als der Grundwert, nämlich das 1,5-Fache. Elias bekommt also die Hälfte mehr als im Vormonat.</p>',
          },
          {
            titel: 'Zusammenhänge zwischen den Größen', auftrag: 'Vervollständige zu einer wahren Aussage und gib ein Beispiel an.', platz: 6,
            teile: [
              { a: 'Je größer der Prozentsatz, umso … der Prozentwert bei gleichem Grundwert.', l: 'Je größer der Prozentsatz, umso <b>größer</b> der Prozentwert. Beispiel: 20 % von 5 sind 1, 60 % von 5 sind 3.' },
              { a: 'Je größer der Grundwert, umso … der Prozentsatz bei gleichem Prozentwert.', l: 'Je größer der Grundwert, umso <b>kleiner</b> der Prozentsatz. Beispiel: 3 von 4 sind 75 %, 3 von 5 sind 60 %.' },
              { a: 'Je kleiner der Prozentwert, umso … der Grundwert bei gleichem Prozentsatz.', l: 'Je kleiner der Prozentwert, umso <b>kleiner</b> der Grundwert. Beispiel: 4 sind 50 % von 8, 3 sind 50 % von 6.' },
            ],
          },
        ],
      },
      {
        nr: 8, stufe: 'gelb', titel: 'Prozentsatz mit Dreisatz berechnen', hilfen: [2, 3], hinweis: DREISATZ,
        aufgaben: [
          {
            titel: 'Reduzierte Preise', platz: 12,
            html: `<p>Ein Schuhgeschäft hat die Preise gesenkt.</p>${schuhTabelle}`,
            tipp: 'Berechne zuerst, wie viel Prozent der neue Preis vom alten Preis ist. Um wie viel Prozent wurde dann gesenkt?',
            teile: [
              {
                a: 'Runde die Preise und berechne im Kopf, um wie viel Prozent die Preise ungefähr gesenkt wurden.',
                l: 'Büro: 35 € von 50 € sind 70 %, also etwa 30 % gesenkt. Sport: 42 € von 49 € sind etwa 86 %, also etwa 14 % gesenkt. Berg: 60 € von 100 € sind 60 %, also etwa 40 % gesenkt. ' +
                  'Party: 60 € von 80 € sind 75 %, also etwa 25 % gesenkt. Bequem: 30 € von 40 € sind 75 %, also etwa 25 % gesenkt. Elegant: 14 € von 20 € sind 70 %, also etwa 30 % gesenkt.',
              },
              ...schuhe.map(([name, , alt, neu], i) => ({
                bst: i ? '' : 'b)',
                a: i ? '' : 'Berechne mit den genauen Preisen, um wie viel Prozent die Preise gesenkt wurden, und vergleiche mit a).',
                ds: { gesucht: 'p', G: alt, W: neu, einheit: '€', groesse: name },
                l: `${name}: neuer Preis ≈ ${z(runde2((neu / alt) * 100))} % des alten, also um ≈ ${z(runde2(100 - (neu / alt) * 100))} % gesenkt.` +
                  (i === schuhe.length - 1 ? ' Die Ergebnisse stimmen ungefähr mit a) überein; die Abweichungen kommen vom Runden.' : ''),
              })),
            ],
          },
          {
            titel: 'Preiserhöhung', auftrag: 'Berechne, um wie viel Prozent der Preis erhöht wurde.', platz: 7,
            tipp: 'Um wie viel Euro (Cent) ist der Preis gestiegen? Welcher Preis ist der Grundwert?',
            teile: [
              { a: 'Eine Bäckerei hat die Preise angepasst. Bisher kostete eine Laugenbrezel 60 ct, jetzt kostet sie 70 ct.', ds: { gesucht: 'p', G: 60, W: 10, einheit: 'ct', groesse: 'Preis' }, l: 'Erhöhung um 10 ct, das sind ≈ 16,67 % des alten Preises.' },
              { a: 'Ein Auto, das bisher 15 900 € gekostet hat, wird jetzt für 16 500 € verkauft.', ds: { gesucht: 'p', G: 15900, W: 600, einheit: '€', groesse: 'Preis' }, l: 'Erhöhung um 600 €, das sind ≈ 3,77 % des alten Preises.' },
            ],
          },
        ],
      },
      {
        nr: 9, stufe: 'gelb', titel: 'Prozentwert mit Dreisatz berechnen', hilfen: [4], hinweis: DREISATZ,
        aufgaben: [
          {
            titel: 'Mehrwertsteuer', platz: 9,
            html: '<p>Auf fast alle Waren wird die Mehrwertsteuer aufgeschlagen. Im Großhandel werden Preise ohne Mehrwertsteuer angegeben. Der Steuersatz beträgt 19 %.</p>' +
              tabelle(['Ware', 'Preis ohne Steuer'], [['Lautsprecher', 'Kopfhörer', 'Mountainbike', 'Skateboard', 'Schlittschuhe', 'Digitalkamera'], ['180 €', '70 €', '390 €', '45 €', '95 €', '225 €']], 'lt-tab-mittig'),
            teile: [
              ...[['Lautsprecher', 180], ['Kopfhörer', 70], ['Mountainbike', 390], ['Skateboard', 45], ['Schlittschuhe', 95], ['Digitalkamera', 225]].map(([n, G], i) => ({
                bst: i ? '' : 'a)', a: i ? '' : 'Wie viel Mehrwertsteuer wird auf die Preise aufgeschlagen?',
                ds: { gesucht: 'W', G, p: 19, einheit: '€', groesse: n }, l: `${n}: ${euro((G * 19) / 100)} Steuer`,
              })),
              { a: 'Wie viel kostet das Mountainbike im Laden?', l: '390 € + 74,10 € = 464,10 €' },
            ],
          },
          {
            titel: 'Wasser im Körper', platz: 8,
            html: '<p>Der menschliche Körper besteht zu etwa 60 % seines Gewichts aus Wasser.</p>',
            teile: [
              { a: 'Matthias wiegt 50 kg. Wie viel Kilogramm Wasser enthält sein Körper?', ds: { gesucht: 'W', G: 50, p: 60, einheit: 'kg', groesse: 'Gewicht' } },
              { a: 'Ein Erwachsener wiegt 82 kg. Wie viel Kilogramm Wasser enthält sein Körper etwa?', ds: { gesucht: 'W', G: 82, p: 60, einheit: 'kg', groesse: 'Gewicht' } },
              { a: 'Bei starkem Schwitzen kann ein Mensch bis zu 2 % seines Gewichts an Wasser verlieren. Wie viel Kilogramm Wasser sind das bei einem 75 kg schweren Menschen?', ds: { gesucht: 'W', G: 75, p: 2, einheit: 'kg', groesse: 'Gewicht' } },
            ],
          },
          {
            titel: 'Grippewelle', platz: 5,
            html: '<p>Die Klasse 7b hat 25 Kinder, davon sind 40 % Jungen und 60 % Mädchen. Während einer Grippewelle fehlen 30 % der Jungen und 20 % der Mädchen. Ermittle, wie viele Kinder an diesem Tag anwesend sind.</p>',
            tipp: 'Berechne zuerst, wie viele Jungen und wie viele Mädchen in der Klasse sind.',
            loesungHtml: '<p>Jungen: 40 % von 25 = 10, davon fehlen 30 % = 3. Mädchen: 60 % von 25 = 15, davon fehlen 20 % = 3.<br>Anwesend sind 25 − 6 = <b>19 Kinder</b> (7 Jungen und 12 Mädchen).</p>',
          },
        ],
      },
      {
        nr: 10, stufe: 'gelb', titel: 'Grundwert mit Dreisatz berechnen', hilfen: [5], hinweis: DREISATZ,
        aufgaben: [
          {
            titel: 'Mieterhöhung', platz: 5,
            html: '<p>Familie Lehmann muss nach einer Mieterhöhung um 6 % jetzt 36 € mehr Miete im Monat zahlen. Berechne die bisherige und die neue Miete.</p>',
            tipp: 'Die 36 € sind 6 % von welcher Miete?',
            teile: [{ bst: '', a: '', ds: { gesucht: 'G', W: 36, p: 6, einheit: '€', groesse: 'Miete' }, l: 'Bisherige Miete 600 €, neue Miete 600 € + 36 € = 636 €.' }],
          },
          {
            titel: 'Eis', platz: 6,
            html: '<p>Eine Sorte Vanilleeis enthält 25 % Zucker, 8 % Fett und 2 % Eiweiß. In einer Kugel dieser Sorte sind durchschnittlich 20 g Zucker enthalten. Ermittle, wie viel Gramm Fett und Eiweiß in einer Kugel sind.</p>',
            tipp: 'Wie schwer ist eine Kugel Eis?',
            teile: [
              { bst: 'Kugel:', a: '', ds: { gesucht: 'G', W: 20, p: 25, einheit: 'g', groesse: 'Masse' }, l: 'Eine Kugel wiegt 80 g.' },
              { bst: 'Fett:', a: '', ds: { gesucht: 'W', G: 80, p: 8, einheit: 'g', groesse: 'Masse' } },
              { bst: 'Eiweiß:', a: '', ds: { gesucht: 'W', G: 80, p: 2, einheit: 'g', groesse: 'Masse' } },
            ],
          },
          {
            titel: 'Grundstück', platz: 5,
            html: '<p>In einem Neubaugebiet dürfen höchstens 55 % der Grundstücksfläche bebaut werden. Familie Schulz hat sich ein Fertighaus ausgesucht, das 11 m breit und 13,50 m lang ist. Wie groß muss das Grundstück mindestens sein?</p>',
            teile: [{ bst: '', a: '', ds: { gesucht: 'G', W: 148.5, p: 55, einheit: 'm²', groesse: 'Fläche' }, l: 'Grundfläche des Hauses: 11 m · 13,5 m = 148,5 m². Das Grundstück muss mindestens 270 m² groß sein.' }],
          },
          {
            titel: 'Umfrage zum Schulweg', platz: 6,
            html: '<p>Bei einer Umfrage zum Schulweg gaben 156 Kinder an, mit dem Bus zu kommen. Das sind 39 % aller Befragten. 21 % kommen mit dem Fahrrad, der Rest zu Fuß oder mit dem Auto.</p>',
            teile: [
              { a: 'Wie viele Kinder wurden befragt?', ds: { gesucht: 'G', W: 156, p: 39, groesse: 'Anzahl Kinder' }, l: 'Es wurden 400 Kinder befragt.' },
              { a: 'Wie viele Kinder kommen mit dem Fahrrad, wie viele zu Fuß oder mit dem Auto?', ds: { gesucht: 'W', G: 400, p: 21, groesse: 'Anzahl Kinder' }, l: '84 Kinder kommen mit dem Fahrrad, 400 − 156 − 84 = 160 Kinder zu Fuß oder mit dem Auto (40 %).' },
            ],
          },
        ],
      },
      // ============================================================ vermischt
      {
        nr: 11, stufe: 'gruen', titel: 'Größen mit Dreisatz berechnen 1', hilfen: [3, 4, 5], hinweis: DREISATZ,
        aufgaben: [
          {
            titel: 'Tabelle ergänzen', auftrag: 'Übertrage die Tabelle und ergänze die fehlenden Werte.', platz: 6,
            html: tabelle11(false), loesungHtml: tabelle11(true), werte11: tab11,
          },
          {
            titel: 'Welcher Wert fehlt?', auftrag: 'Gib an, ob der Grundwert, der Prozentwert oder der Prozentsatz gesucht ist. Berechne dann den fehlenden Wert.', spalten: 3, platz: 6,
            teile: [
              { a: '20 % von 450 sind ▢.', ds: { gesucht: 'W', G: 450, p: 20 }, l: 'Prozentwert gesucht: 90' },
              { a: '90 sind ▢ % von 360.', ds: { gesucht: 'p', G: 360, W: 90 }, l: 'Prozentsatz gesucht: 25 %' },
              { a: '90 sind 30 % von ▢.', ds: { gesucht: 'G', W: 90, p: 30 }, l: 'Grundwert gesucht: 300' },
            ],
          },
          {
            titel: 'Sachaufgaben', auftrag: 'Gib an, welche Größen gegeben sind und welche gesucht ist. Berechne dann die gesuchte Größe.', platz: 9,
            teile: [
              { a: 'Von 28 Kindern einer Klasse spielen 7 ein Instrument. Wie viel Prozent sind das?', ds: { gesucht: 'p', G: 28, W: 7, groesse: 'Anzahl Kinder' }, l: 'Gesucht: Prozentsatz. 25 % der Kinder spielen ein Instrument.' },
              { a: 'Ein Fahrrad kostet 480 €. Beim Kauf zahlt man 15 % an. Wie hoch ist die Anzahlung?', ds: { gesucht: 'W', G: 480, p: 15, einheit: '€', groesse: 'Preis' }, l: 'Gesucht: Prozentwert. Die Anzahlung beträgt 72 €.' },
              { a: 'Ein Handy-Akku ist zu 35 % geladen. Das entspricht 1400 mAh. Wie groß ist die Kapazität des vollen Akkus?', ds: { gesucht: 'G', W: 1400, p: 35, einheit: 'mAh', groesse: 'Ladung' }, l: 'Gesucht: Grundwert. Der volle Akku hat 4000 mAh.' },
              { a: 'Beim Spendenlauf wollte die Klasse 800 € sammeln. Am Ende waren es 920 €. Wie viel Prozent des Ziels hat sie erreicht?', ds: { gesucht: 'p', G: 800, W: 920, einheit: '€', groesse: 'Geld' }, l: 'Gesucht: Prozentsatz. Die Klasse hat 115 % ihres Ziels erreicht.' },
            ],
          },
        ],
      },
      {
        nr: 12, stufe: 'gelb', titel: 'Größen mit Dreisatz berechnen 2', hilfen: [3, 4, 5], hinweis: DREISATZ,
        aufgaben: [
          {
            titel: 'Wer verdient am Turnschuh?', platz: 8,
            html: '<p>Vom Verkaufspreis eines Turnschuhs erhalten das Schuhgeschäft (mit Steuern) 50 %, die Herstellerfirma 33 % und Transport und Herstellung 16 %. Der Rest ist der Lohn der Näherin.</p>',
            teile: [
              { a: 'Berechne den Anteil des Verkaufspreises in Prozent, den die Näherin erhält.', l: '100 % − (50 % + 33 % + 16 %) = 1 %' },
              { a: 'Auf Transport und Herstellung entfallen 8 €. Berechne, wie viel der Turnschuh kostet.', ds: { gesucht: 'G', W: 8, p: 16, einheit: '€', groesse: 'Preis' }, l: 'Der Turnschuh kostet 50 €.' },
              { a: 'Berechne den Lohn der Näherin bei einem Verkaufspreis von 79 €.', ds: { gesucht: 'W', G: 79, p: 1, einheit: '€', groesse: 'Preis' }, l: 'Die Näherin erhält 0,79 €, also 79 ct.' },
            ],
          },
          {
            titel: 'Kraftstoffverbrauch', platz: 7,
            html: '<p>Ein Auto verbraucht laut Hersteller 6,3 Liter Kraftstoff auf 100 km. Kontrollen ergaben, dass es tatsächlich 38 % mehr verbraucht. Ein Liter kostet 1,60 €. Eine Autofahrerin fährt 20 000 km im Jahr. Berechne, wie viel mehr Geld sie im Jahr für Kraftstoff ausgeben muss als nach der Herstellerangabe.</p>',
            tipp: 'Berechne zuerst, wie viele Liter sie laut Hersteller im Jahr braucht.',
            teile: [{ bst: '', a: '', ds: { gesucht: 'W', G: 1260, p: 38, einheit: 'ℓ', groesse: 'Kraftstoff' }, l: 'Laut Hersteller: 200 · 6,3 ℓ = 1260 ℓ, das kostet 2016 €. Mehrverbrauch: 38 % von 1260 ℓ = 478,8 ℓ. Mehrkosten: 478,8 · 1,60 € = <b>766,08 €</b>.' }],
          },
          {
            titel: 'Klassen vergleichen', platz: 6,
            html: '<p>In der 7a (28 Kinder) haben 21 Kinder ihre Hausaufgaben gemacht, in der 7b (25 Kinder) waren es 19 Kinder. Welche Klasse schneidet besser ab? Begründe.</p>',
            teile: [
              { bst: '7a:', a: '', ds: { gesucht: 'p', G: 28, W: 21, groesse: 'Anzahl Kinder' } },
              { bst: '7b:', a: '', ds: { gesucht: 'p', G: 25, W: 19, groesse: 'Anzahl Kinder' }, l: '76 %. Die 7b schneidet etwas besser ab, obwohl dort weniger Kinder ihre Hausaufgaben gemacht haben.' },
            ],
          },
          {
            titel: 'Sinnvolle Aussagen?', auftrag: 'Gib an, welche Aussagen stimmen können und welche nicht sinnvoll sind. Begründe.', platz: 5,
            teile: [
              { a: 'Die Salami besteht zu 120 % aus Fett.', l: 'Nicht sinnvoll: Ein Anteil an einem Ganzen kann nicht größer als 100 % sein.' },
              { a: 'Die Einwohnerzahl einer Stadt ist um 120 % gestiegen.', l: 'Kann stimmen: Eine Zunahme kann größer als 100 % sein. Die Einwohnerzahl hätte sich dann mehr als verdoppelt.' },
              { a: 'Stephanie hat 120 % mehr Schokolade gegessen als Stephan.', l: 'Kann stimmen: Stephanie hätte dann mehr als doppelt so viel gegessen wie Stephan.' },
            ],
          },
        ],
      },
      // ============================================================ Formeln (nach AB 09)
      {
        nr: 13, stufe: 'gruen', titel: 'Formeln anwenden', hilfen: [6], hinweis: FORMELN,
        aufgaben: [
          {
            titel: 'Prozentsatz', auftrag: 'Berechne den Prozentsatz. Runde, wenn nötig, auf zwei Nachkommastellen.', spalten: 4, platz: 5,
            teile: [[40, 81, 'm'], [24, 50, 'kg'], [58, 600, '€'], [12, 47, 'm²']].map(([W, G, e]) => ({ a: `${z(W)} ${e} von ${z(G)} ${e}`, fo: { gesucht: 'p', G, W, einheit: e } })),
          },
          {
            titel: 'Prozentwert', auftrag: 'Berechne den Prozentwert. Runde, wenn nötig, auf zwei Nachkommastellen.', spalten: 3, platz: 8,
            teile: [[19, 707, '€'], [31.7, 519, 'kg'], [82, 69, 'm²'], [48.9, 150, 'm'], [8.9, 590, '€'], [73.8, 487, 'kg'], [17.8, 899, 'cm³'], [53.8, 3.75, 'km'], [111, 222, 'm']]
              .map(([p, G, e]) => ({ a: `${z(p)} % von ${z(G)} ${e}`, fo: { gesucht: 'W', G, p, einheit: e } })),
          },
          {
            titel: 'Grundwert', auftrag: 'Berechne den Grundwert.', spalten: 2, platz: 7,
            teile: [[80, 16, 'kg'], [90, 60, 'm³'], [36, 12, 't'], [5, 40, 's'], [280, 125, 'min'], [28.5, 19, '€']]
              .map(([W, p, e]) => ({ a: `${e === '€' ? lt.geld(W) : z(W)} ${e} sind ${z(p)} % des Grundwerts.`, fo: { gesucht: 'G', W, p, einheit: e } })),
          },
        ],
      },
      {
        nr: 14, stufe: 'gelb', titel: 'Formeln anwenden', hilfen: [6], hinweis: FORMELN,
        aufgaben: [
          {
            titel: 'Sportverein', platz: 7,
            html: '<p>Ein Sportverein hat 600 Mitglieder. 35 % davon sind Kinder und Jugendliche. Von ihnen spielen 40 % Fußball.</p>',
            tipp: 'Berechne zuerst, wie viele Kinder und Jugendliche im Verein sind.',
            teile: [
              { a: 'Wie viele Kinder und Jugendliche spielen Fußball?', fo: { gesucht: 'W', G: 210, p: 40 }, l: '35 % von 600 = 210 Kinder und Jugendliche; 40 % von 210 = <b>84</b> spielen Fußball.' },
              { a: 'Wie viel Prozent aller Mitglieder sind das?', fo: { gesucht: 'p', G: 600, W: 84 } },
            ],
          },
          {
            titel: 'Schulweg', platz: 7,
            teile: [
              { a: '144 Kinder kommen zu Fuß zur Schule; das sind 25 % aller Kinder. Wie viele Kinder hat die Schule?', fo: { gesucht: 'G', W: 144, p: 25 }, l: 'Die Schule hat 576 Kinder.' },
              { a: 'Von 550 Kindern kommen 38 % von auswärts. Wie viele Kinder sind das?', fo: { gesucht: 'W', G: 550, p: 38 }, l: '209 Kinder kommen von auswärts.' },
              { a: 'Von 840 Kindern sind 126 in Klasse 6. Wie viel Prozent aller Kinder sind in den anderen Klassenstufen?', fo: { gesucht: 'p', G: 840, W: 126 }, l: '15 % sind in Klasse 6, also 85 % in den anderen Klassenstufen.' },
            ],
          },
          {
            titel: 'Salz aus Meerwasser', platz: 6,
            html: '<p>Am Mittelmeer wird Salz aus Meerwasser gewonnen. Sein Salzgehalt liegt zwischen 2,5 % und 3,9 %. Wie viel Meerwasser braucht man für 250 g Salz?</p><p><i>Hinweis: Die Antwort ist eine „zwischen … und …“-Angabe. Du musst also zwei Werte berechnen.</i></p>',
            teile: [
              { bst: '2,5 %:', a: '', fo: { gesucht: 'G', W: 250, p: 2.5, einheit: 'g' } },
              { bst: '3,9 %:', a: '', fo: { gesucht: 'G', W: 250, p: 3.9, einheit: 'g' }, l: '≈ 6410,26 g. Man braucht zwischen etwa 6,4 kg und 10 kg Meerwasser.' },
            ],
          },
        ],
      },
      // ============================================================ rot (schwierig, AFB III)
      {
        nr: 15, stufe: 'rot', titel: 'Prozent oder Prozentpunkte?', hilfen: [2, 3], hinweis: ROT,
        aufgaben: [
          {
            titel: 'Wahlergebnis', platz: 7,
            html: '<div class="lt-kasten"><b>Prozentpunkte:</b> Vergleicht man zwei Prozentsätze, gibt man ihren Unterschied in <b>Prozentpunkten</b> an. Steigt ein Anteil von 20 % auf 25 %, ist er um <b>5 Prozentpunkte</b> gestiegen.</div>' +
              '<p>Bei einer Gemeinderatswahl kam Partei A vor fünf Jahren auf 32 % der Stimmen, jetzt nur noch auf 28 %. Partei B kam vor fünf Jahren auf 8 %, jetzt auf 12 %.</p>',
            tipp: 'Bei b) ist der alte Anteil der Grundwert und die Änderung der Prozentwert.',
            teile: [
              { a: 'Um wie viele Prozentpunkte hat sich der Anteil der beiden Parteien verändert?', l: 'Partei A: $32\\,\\% - 28\\,\\% = 4$, also 4 Prozentpunkte weniger. Partei B: $12\\,\\% - 8\\,\\% = 4$, also 4 Prozentpunkte mehr.' },
              { a: 'Um wie viel Prozent hat sich der Anteil der beiden Parteien verändert?', l: 'Partei A: 4 von 32 sind 12,5 %. Der Anteil ist um 12,5 % gesunken. Partei B: 4 von 8 sind 50 %. Der Anteil ist um 50 % gestiegen.' },
              { a: 'Eine Zeitung schreibt: „Partei B legt um 4 % zu.“ Partei B schreibt: „Wir legen um 50 % zu!“ Beurteile beide Aussagen.', l: 'Die Zeitung meint 4 Prozentpunkte, „4 %“ ist falsch. Partei B rechnet richtig, denn ihr Anteil ist um die Hälfte gewachsen. Die Angabe „50 %“ lässt den Erfolg aber viel größer wirken, als er ist: Nur 4 von 100 Wählenden mehr haben B gewählt.' },
            ],
          },
          {
            titel: 'Mit dem Fahrrad zur Schule', platz: 6,
            html: '<p>An einer Schule kamen letztes Jahr 15 % aller Kinder mit dem Fahrrad, dieses Jahr sind es 18 %. Tom sagt: „Das sind 3 % mehr.“ Mia sagt: „Das sind 20 % mehr.“</p>',
            teile: [
              { a: 'Die Schule hat in beiden Jahren 600 Kinder. Berechne, wie viele Kinder jeweils mit dem Fahrrad kommen.', l: '15 % von 600 sind 90 Kinder, 18 % von 600 sind 108 Kinder.' },
              { a: 'Wer hat recht? Begründe mit deinen Ergebnissen aus a).', l: 'Mia hat recht: 18 Kinder mehr, und 18 von 90 sind 20 %. Tom hat sich ungenau ausgedrückt: Der Anteil ist um 3 <b>Prozentpunkte</b> gestiegen, nicht um 3 %.' },
            ],
          },
          {
            titel: 'Kann das sein?', auftrag: 'Entscheide, ob die Aussage stimmen kann. Begründe mit einem Beispiel oder erkläre, warum sie nicht stimmen kann.', platz: 6,
            teile: [
              { a: 'Der Anteil der Elektroautos ist um 100 % gestiegen.', l: 'Kann stimmen: Der Anteil hat sich verdoppelt, z. B. von 3 % auf 6 %.' },
              { a: 'Der Anteil der Elektroautos ist um 100 Prozentpunkte gestiegen.', l: 'Kann nur stimmen, wenn der Anteil von 0 % auf 100 % gestiegen ist, also vorher kein und jetzt jedes Auto ein Elektroauto ist. Das ist praktisch unmöglich.' },
              { a: 'Der Anteil der Raucher ist um 150 % gesunken.', l: 'Kann nicht stimmen: Sinkt ein Anteil um 100 %, ist er schon 0 %. Weniger als nichts geht nicht.' },
            ],
          },
        ],
      },
      {
        nr: 16, stufe: 'rot', titel: 'Angebote vergleichen', hilfen: [3, 4], hinweis: ROT,
        aufgaben: [
          {
            titel: 'Joghurt im Angebot', platz: 8,
            html: '<p>Ein Becher Joghurt kostet 0,90 €. Laden A wirbt mit „Nimm 3, zahl 2“. Laden B wirbt mit „30 % Rabatt auf alles“.</p>',
            teile: [
              { a: 'Du kaufst 3 Becher. Berechne den Preis in beiden Läden.', l: 'Laden A: Du zahlst 2 Becher, also 1,80 €. Laden B: 3 Becher kosten 2,70 €; 30 % davon sind 0,81 €, du zahlst also 1,89 €. Laden A ist günstiger.' },
              { a: 'Wie viel Prozent Rabatt bekommst du in Laden A?', l: 'Du sparst 0,90 € von 2,70 €. Das sind $33\\frac{1}{3}\\,\\%$, also etwa 33,3 %.' },
              { a: 'Du brauchst 4 Becher. Welcher Laden ist jetzt günstiger? Erkläre, woran das liegt.', l: 'Laden A: 3 Becher für 1,80 € und ein Becher für 0,90 €, zusammen 2,70 €. Laden B: 4 Becher kosten 3,60 €; 30 % davon sind 1,08 €, du zahlst 2,52 €. Laden B ist günstiger, weil der vierte Becher in Laden A keinen Rabatt bekommt.' },
            ],
          },
          {
            titel: 'Doppelter Rabatt', platz: 9,
            html: '<p>Eine Jacke kostet 80 €. Geschäft X gibt 10 % Rabatt und zieht an der Kasse noch einmal 10 % vom reduzierten Preis ab. Geschäft Y gibt 20 % Rabatt.</p>',
            tipp: 'Berechne in X zuerst den Preis nach dem ersten Rabatt. Dieser Preis ist der Grundwert für den zweiten Rabatt.',
            teile: [
              { a: 'Berechne den Preis der Jacke in beiden Geschäften.', l: 'X: 10 % von 80 € sind 8 €, also 72 €. 10 % von 72 € sind 7,20 €, also 64,80 €. Y: 20 % von 80 € sind 16 €, also 64 €.' },
              { a: 'Lisa meint: „Zweimal 10 % Rabatt ist dasselbe wie 20 % Rabatt.“ Nimm Stellung.', l: 'Lisa hat nicht recht. Der zweite Rabatt wird vom schon reduzierten Preis berechnet und ist deshalb kleiner. Insgesamt spart man in X 15,20 € von 80 €, das sind 19 %.' },
              { a: 'Ein drittes Geschäft zieht erst 10 % und dann 20 % ab. Spielt es eine Rolle, ob erst 10 % oder erst 20 % abgezogen werden? Begründe mit einer Rechnung.', l: 'Erst 10 %: 80 € → 72 € → 72 € − 14,40 € = 57,60 €. Erst 20 %: 80 € → 64 € → 64 € − 6,40 € = 57,60 €. Die Reihenfolge spielt keine Rolle.' },
            ],
          },
          {
            titel: 'Werbung prüfen', platz: 5,
            html: '<p>Erfinde ein Angebot mit Prozenten, das besser klingt, als es ist. Zeige mit einer Rechnung, wie viel man wirklich spart.</p>',
            loesungHtml: '<p>Zum Beispiel: „Zweimal 25 % Rabatt!“ klingt nach 50 %. Bei 100 € zahlt man aber 75 € und dann 75 € − 18,75 € = 56,25 €. Man spart also nur 43,75 %.</p><p>Auch möglich: „Nimm 4, zahl 3“ klingt nach viel, ist aber nur 25 % Rabatt, und auch nur, wenn man wirklich 4 Stück braucht.</p>',
          },
        ],
      },
      {
        nr: 17, stufe: 'rot', titel: 'Wenn sich das Ganze ändert', hilfen: [3, 4, 5], hinweis: ROT,
        aufgaben: [
          {
            titel: 'Saftschorle', platz: 8,
            html: '<p>Ein Krug enthält 2 Liter Apfelsaftschorle. 40 % davon sind Apfelsaft, der Rest ist Wasser.</p>',
            tipp: 'Beim Verdünnen ändert sich die Menge Saft nicht. Sie ist der Prozentwert der neuen, größeren Gesamtmenge.',
            teile: [
              { a: 'Wie viel Liter Apfelsaft enthält der Krug?', ds: { gesucht: 'W', G: 2, p: 40, einheit: 'Liter', groesse: 'Menge' }, l: 'Der Krug enthält 0,8 Liter Apfelsaft.' },
              { a: 'Die Schorle ist zu süß. Es soll so viel Wasser dazukommen, dass nur noch 25 % Apfelsaft enthalten sind. Wie viel Wasser muss man hinzufügen?', ds: { gesucht: 'G', W: 0.8, p: 25, einheit: 'Liter', groesse: 'Menge' }, l: 'Die neue Schorle hat 3,2 Liter. Man muss also 1,2 Liter Wasser hinzufügen.' },
              { a: 'Kann man durch Hinzufügen von Wasser einen Saftanteil von 50 % erreichen? Begründe.', l: 'Nein. Durch Wasser wird die Gesamtmenge größer, die Saftmenge bleibt gleich. Der Saftanteil kann also nur kleiner werden, nicht größer.' },
            ],
          },
          {
            titel: 'Gurken trocknen', platz: 9,
            html: '<p>100 kg frische Gurken bestehen zu 99 % aus Wasser. Nach einigen Tagen Lagerung ist etwas Wasser verdunstet. Jetzt bestehen die Gurken nur noch zu 98 % aus Wasser.</p>',
            tipp: 'Was ändert sich beim Trocknen nicht? Berechne zuerst, wie viel Kilogramm das sind.',
            teile: [
              { a: 'Schätze zuerst: Wie schwer sind die Gurken jetzt?', l: 'Viele schätzen etwa 99 kg. Das ist falsch, siehe b).' },
              { a: 'Berechne, wie schwer die Gurken jetzt sind.', ds: { gesucht: 'G', W: 1, p: 2, einheit: 'kg', groesse: 'Masse' }, l: 'Der Rest ohne Wasser bleibt gleich: 1 % von 100 kg = 1 kg. Er macht jetzt 2 % aus, die Gurken wiegen also nur noch 50 kg.' },
              { a: 'Erkläre, warum das Ergebnis so überraschend ist.', l: 'Der Anteil, der kein Wasser ist, hat sich von 1 % auf 2 % verdoppelt. Da dieser Teil gleich schwer bleibt, muss das Ganze halb so schwer geworden sein. Eine kleine Änderung beim Wasseranteil bedeutet hier eine große Änderung der Masse.' },
            ],
          },
          {
            titel: 'Neue Klasse', platz: 6,
            html: '<p>In einer Klasse mit 25 Kindern sind 40 % Mädchen.</p>',
            teile: [
              { a: 'Wie viele Mädchen müssten neu in die Klasse kommen, damit die Hälfte der Kinder Mädchen sind?', l: '40 % von 25 sind 10 Mädchen und 15 Jungen. Bei 50 % müssen es genauso viele Mädchen wie Jungen sein, also müssten 5 Mädchen dazukommen (30 Kinder).' },
              { a: 'Leon sagt: „Wenn 10 % mehr Mädchen dazukommen, sind es 50 %.“ Nimm Stellung.', l: 'Leon hat nicht recht. 10 % mehr Mädchen wäre nur 1 Mädchen mehr (10 % von 10). Gemeint sind wohl 10 Prozentpunkte. Es müssen aber 5 Mädchen dazukommen, damit der Anteil um 10 Prozentpunkte auf 50 % steigt.' },
            ],
          },
        ],
      },
    ],

    hilfen: [
      { nr: 1, titel: 'Wiederholung Prozentschreibweise', html: H1 },
      { nr: 2, titel: 'Grundbegriffe der Prozentrechnung', html: H2 },
      { nr: 3, titel: 'Dreisatz 1 – Prozentsatz berechnen', html: hilfeDreisatz('p') },
      { nr: 4, titel: 'Dreisatz 2 – Prozentwert berechnen', html: hilfeDreisatz('W') },
      { nr: 5, titel: 'Dreisatz 3 – Grundwert berechnen', html: hilfeDreisatz('G') },
      { nr: 6, titel: 'Formeln der Prozentrechnung', html: H6 },
    ],
  };
})(typeof window !== 'undefined' ? window : globalThis);
