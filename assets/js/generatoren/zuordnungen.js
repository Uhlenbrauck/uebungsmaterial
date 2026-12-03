/*
 * Aufgaben-Generatoren: Proportionale und antiproportionale Zuordnungen (Klasse 7)
 *
 * Format der Aufgaben: siehe generatoren/rationale-zahlen.js.
 * Wertetabellen stehen wie auf den Arbeitsblättern senkrecht (links die Ausgangsgröße).
 * Alle Werte sind exakte Brüche (UM.Bruch); Geldbeträge haben höchstens zwei Nachkommastellen.
 * In Graphen stehen keine Werte an den Punkten, weil das Ablesen geübt wird.
 *
 * Die Aufgaben orientieren sich an den Arbeitsblättern und der Kompetenzliste,
 * nicht an den Aufgaben der Klassenarbeit.
 */
(function (global) {
  'use strict';
  const UM = (global.UM = global.UM || {});
  const { Bruch } = UM;
  const R = UM.zufall;
  const gen = (UM.generatoren = UM.generatoren || {});

  // ---------- Zahlen ----------
  const B = (x) => Bruch.von(x);
  /** Anzahl der Nachkommastellen (nur endliche Dezimalzahlen) */
  function stellen(b) {
    if (!b.istEndlichDezimal()) return Infinity;
    let k = 0;
    while ((10 ** k) % b.n !== 0) k++;
    return k;
  }
  /** Zahl als Text mit Komma; Geld immer mit zwei Nachkommastellen */
  function zt(b, geld = false) {
    b = B(b);
    if (geld) return b.zahl().toFixed(2).replace('.', ',');
    const s = b.istGanz() ? String(b.z) : b.dezText();
    return s.replace('-', '−');
  }
  const zx = (b, geld) => zt(b, geld).replace(',', '{,}');
  const $ = (t) => `$${t}$`;
  const zFeld = (label, antwort, extra = {}) => ({ art: 'zahl', label, antwort: B(antwort), ...extra });
  const auswahl = (label, richtig, falsche) => {
    const optionen = R.mische([richtig, ...falsche.filter((o, i, a) => o !== richtig && a.indexOf(o) === i)]);
    return { art: 'auswahl', label, optionen, richtig: optionen.indexOf(richtig) };
  };
  /** Feste Reihenfolge der Optionen (z. B. ja/nein) */
  const auswahlFest = (label, optionen, richtig) => ({ art: 'auswahl', label, optionen, richtig });
  const einheitText = (e) => (e ? ' ' + e : '');

  // ---------- Tabellen ----------
  const kopf = (name, e) => (e ? `${name} (in ${e === 'Tage' ? 'Tagen' : e})` : name);
  /** Senkrechte Wertetabelle; Zellen sind Texte (Lücken z. B. „A“). extra = dritte Spalte (Überschrift) */
  function tabelleHtml(k1, k2, zeilen, extra) {
    const th = (t) => `<th>${t}</th>`;
    return `<div class="tabelle-scroll"><table class="k5-tabelle zu-tabelle"><thead><tr>${th(k1)}${th(k2)}${extra ? th(extra) : ''}</tr></thead><tbody>${
      zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}${extra ? '<td></td>' : ''}</tr>`).join('')}</tbody></table></div>`;
  }
  const luecke = (n) => `<span class="zu-luecke">${n}</span>`;

  // =====================================================================
  // Sachzusammenhänge
  // =====================================================================
  /*
   * Proportional: y = q · x.
   *   q, xs     mögliche Faktoren und Ausgangswerte (Texte mit Komma)
   *   bed       Bedeutung des Proportionalitätsfaktors, falsch = Ablenker
   *   satz      Aussage über ein Wertepaar, fy/fx Fragen nach y bzw. x
   */
  const P_KONTEXTE = [
    {
      x: 'Masse', xe: 'kg', y: 'Preis', ye: '€', geld: true, q: ['1,2', '1,5', '1,8', '2,4', '2,8', '3,2'], xs: ['0,5', '1,5', '2', '2,5', '3', '4', '5', '6'],
      qe: '€ pro kg', bed: 'der Preis für 1 kg Äpfel', falsch: ['die Masse an Äpfeln, die man für 1 € bekommt', 'der Preis für alle Äpfel in der Tabelle'],
      satz: (x, y) => `${x} kg Äpfel kosten ${y} €.`, fy: (x) => `Wie viel kosten ${x} kg Äpfel?`, fx: (y) => `Wie viel kg Äpfel bekommt man für ${y} €?`,
    },
    {
      x: 'Volumen', xe: 'ℓ', y: 'Preis', ye: '€', geld: true, q: ['1,65', '1,72', '1,79', '1,85'], xs: ['5', '10', '15', '20', '25', '30', '35', '40', '45', '50'],
      qe: '€ pro ℓ', bed: 'der Preis für 1 Liter Benzin', falsch: ['die Menge Benzin, die man für 1 € bekommt', 'der Preis für eine volle Tankfüllung'],
      satz: (x, y) => `An einer Tankstelle kosten ${x} ℓ Benzin ${y} €.`, fy: (x) => `Wie viel kosten ${x} ℓ?`, fx: (y) => `Wie viel Liter bekommt man für ${y} €?`,
    },
    {
      x: 'Zeit', xe: 'h', y: 'Strecke', ye: 'km', q: ['12', '15', '16', '18', '20'], xs: ['0,5', '1,5', '2', '2,5', '3', '4', '5'],
      qe: 'km pro h', bed: 'die Strecke, die der Radfahrer in 1 Stunde zurücklegt (seine Geschwindigkeit)', falsch: ['die Zeit, die der Radfahrer für 1 km braucht', 'die Länge der ganzen Radtour'],
      satz: (x, y) => `Ein Radfahrer fährt mit gleichbleibender Geschwindigkeit. In ${x} h legt er ${y} km zurück.`, fy: (x) => `Wie weit kommt er in ${x} h?`, fx: (y) => `Wie lange braucht er für ${y} km?`,
    },
    {
      x: 'Zeit', xe: 'min', y: 'Wassermenge', ye: 'ℓ', q: ['6', '8', '12', '15', '18'], xs: ['2', '3', '4', '5', '6', '8', '10', '12', '15'],
      qe: 'ℓ pro min', bed: 'die Wassermenge, die in 1 Minute ins Becken läuft', falsch: ['die Zeit, bis 1 Liter eingelaufen ist', 'die Wassermenge, die ins volle Becken passt'],
      satz: (x, y) => `Ein Planschbecken wird gleichmäßig gefüllt. In ${x} min laufen ${y} ℓ Wasser ein.`, fy: (x) => `Wie viel Wasser läuft in ${x} min ein?`, fx: (y) => `Wie lange dauert es, bis ${y} ℓ eingelaufen sind?`,
    },
    {
      x: 'Länge', xe: 'm', y: 'Preis', ye: '€', geld: true, q: ['4,5', '6', '7,5', '8,4', '12,5'], xs: ['0,5', '1,5', '2', '2,5', '3', '4', '6'],
      qe: '€ pro m', bed: 'der Preis für 1 m Stoff', falsch: ['die Stofflänge, die man für 1 € bekommt', 'der Preis für eine ganze Stoffrolle'],
      satz: (x, y) => `${x} m Stoff kosten ${y} €.`, fy: (x) => `Wie viel kosten ${x} m Stoff?`, fx: (y) => `Wie viel Meter Stoff bekommt man für ${y} €?`,
    },
    {
      x: 'Anzahl der Fotos', xe: '', y: 'Preis', ye: '€', geld: true, q: ['0,15', '0,19', '0,25', '0,35'], xs: ['4', '6', '8', '10', '12', '15', '20', '24', '30', '40'],
      qe: '€ pro Foto', bed: 'der Preis für ein Foto', falsch: ['die Anzahl der Fotos, die man für 1 € bekommt', 'der Preis für alle Fotos zusammen'],
      satz: (x, y) => `Für ${x} Fotoabzüge bezahlt man ${y} €.`, fy: (x) => `Wie viel kosten ${x} Abzüge?`, fx: (y) => `Wie viele Abzüge bekommt man für ${y} €?`,
    },
    {
      x: 'Anzahl der Blätter', xe: '', y: 'Höhe des Stapels', ye: 'mm', q: ['0,1', '0,08', '0,12'], xs: ['50', '100', '150', '200', '250', '300', '400', '500'],
      qe: 'mm pro Blatt', bed: 'die Dicke eines Blattes', falsch: ['die Anzahl der Blätter für 1 mm Stapelhöhe', 'die Höhe des ganzen Stapels'],
      satz: (x, y) => `Ein Stapel aus ${x} Blättern Papier ist ${y} mm hoch.`, fy: (x) => `Wie hoch ist ein Stapel aus ${x} Blättern?`, fx: (y) => `Wie viele Blätter hat ein Stapel, der ${y} mm hoch ist?`,
    },
  ];

  /*
   * Antiproportional: x · y = k (Gesamtgröße).
   *   k, xs     mögliche Gesamtgrößen und Ausgangswerte
   */
  const A_KONTEXTE = [
    {
      x: 'Anzahl der Personen', xe: '', y: 'Zeit', ye: 'Tage', k: [360, 480, 600, 720, 840], xs: [4, 5, 6, 8, 10, 12, 15, 16, 20, 24, 30, 40],
      ke: 'Personentage', bed: 'wie viele Tage der Vorrat für eine einzige Person reichen würde', falsch: ['wie viele Personen insgesamt versorgt werden', 'wie viele Tage der Vorrat für alle Personen zusammen reicht'],
      satz: (x, y) => `Auf einer Forschungsstation reicht der Vorrat an Lebensmitteln für ${x} Personen ${y} Tage.`,
      fy: (x) => `Wie lange reicht er für ${x} Personen?`, fx: (y) => `Für wie viele Personen reicht er ${y} Tage?`,
    },
    {
      x: 'Anzahl der Pumpen', xe: '', y: 'Zeit', ye: 'h', k: [24, 36, 48, 60, 72], xs: [2, 3, 4, 5, 6, 8, 10, 12],
      ke: 'h', bed: 'wie lange eine einzige Pumpe für die ganze Arbeit brauchen würde', falsch: ['wie viele Pumpen man mindestens braucht', 'wie viel Wasser eine Pumpe in 1 Stunde schafft'],
      satz: (x, y) => `Gleich starke Pumpen sollen einen überfluteten Keller leer pumpen. ${x} Pumpen brauchen dafür ${y} h.`,
      fy: (x) => `Wie lange brauchen ${x} Pumpen?`, fx: (y) => `Wie viele Pumpen braucht man, damit es ${y} h dauert?`,
    },
    {
      x: 'Geschwindigkeit', xe: 'km/h', y: 'Fahrzeit', ye: 'h', k: [120, 180, 240, 300, 360], xs: [40, 48, 50, 60, 75, 80, 90, 100, 120],
      ke: 'km', bed: 'die Länge der Strecke', falsch: ['die Geschwindigkeit für eine Fahrzeit von 1 Stunde', 'die gesamte Fahrzeit'],
      satz: (x, y) => `Ein Bus fährt mit gleichbleibender Geschwindigkeit von ${x} km/h und braucht für eine Strecke ${y} h.`,
      fy: (x) => `Wie lange braucht er für dieselbe Strecke mit ${x} km/h?`, fx: (y) => `Wie schnell muss er fahren, um die Strecke in ${y} h zu schaffen?`,
    },
    {
      x: 'Länge', xe: 'm', y: 'Breite', ye: 'm', k: [240, 360, 480, 600, 720], xs: [10, 12, 15, 16, 20, 24, 25, 30, 40, 48],
      ke: 'm²', bed: 'der Flächeninhalt des Gartens', falsch: ['der Umfang des Gartens', 'die Länge des Zauns an einer Seite'],
      satz: (x, y) => `Ein rechteckiger Garten soll einen festen Flächeninhalt haben. Bei einer Länge von ${x} m ist er ${y} m breit.`,
      fy: (x) => `Wie breit ist er bei einer Länge von ${x} m?`, fx: (y) => `Wie lang ist er bei einer Breite von ${y} m?`,
    },
    {
      x: 'Anzahl der Personen', xe: '', y: 'Anteil pro Person', ye: '€', geld: true, k: [360, 480, 600, 720, 900, 1200], xs: [3, 4, 5, 6, 8, 10, 12, 15, 16, 20, 24, 25],
      ke: '€', bed: 'der Gewinn, der insgesamt verteilt wird', falsch: ['der Anteil einer Person', 'die Anzahl der Personen, die mitspielen'],
      satz: (x, y) => `Eine Tippgemeinschaft teilt einen Gewinn gleichmäßig. Bei ${x} Personen bekommt jede ${y} €.`,
      fy: (x) => `Wie viel bekommt jede Person, wenn es ${x} Personen sind?`, fx: (y) => `Wie viele Personen sind es, wenn jede ${y} € bekommt?`,
    },
    {
      x: 'Flaschen pro Kiste', xe: '', y: 'Anzahl der Kisten', ye: '', k: [240, 360, 480, 720], xs: [6, 8, 10, 12, 15, 20, 24, 30],
      ke: 'Flaschen', bed: 'die Anzahl aller Flaschen', falsch: ['die Anzahl der Kisten', 'die Anzahl der Flaschen in einer Kiste'],
      satz: (x, y) => `Ein Getränkehändler füllt Flaschen in Kisten. Mit ${x} Flaschen pro Kiste braucht er ${y} Kisten.`,
      fy: (x) => `Wie viele Kisten braucht er mit ${x} Flaschen pro Kiste?`, fx: (y) => `Wie viele Flaschen müssen in eine Kiste, damit er ${y} Kisten braucht?`,
      ganz: true,
    },
  ];

  /** Zufälliges proportionales Wertepaar-Set: q und verschiedene x mit y ≤ 2 Nachkommastellen */
  function pWerte(k, anzahl, opt = {}) {
    for (;;) {
      const q = B(opt.q || R.wahl(k.q));
      const xs = R.mische(k.xs).slice(0, anzahl).map(B);
      const ys = xs.map((x) => q.mal(x));
      if (ys.every((y) => stellen(y) <= 2)) return { q, xs, ys };
    }
  }
  /** Antiproportional: k und verschiedene x mit y ≤ 2 Nachkommastellen (bei k.ganz nur ganze y) */
  function aWerte(kon, anzahl) {
    for (;;) {
      const k = B(R.wahl(kon.k));
      const xs = R.mische(kon.xs).slice(0, anzahl).map(B);
      const ys = xs.map((x) => k.durch(x));
      if (ys.every((y) => (kon.ganz ? y.istGanz() : stellen(y) <= (kon.geld ? 2 : 1)))) return { k, xs, ys };
    }
  }

  // =====================================================================
  // Aussagen über Zuordnungen (proportional p, antiproportional a, keins von beiden k)
  //   xA = Ausgangsgröße im Akkusativ, y = zugeordnete Größe im Nominativ
  // =====================================================================
  const AUSSAGEN = [
    // proportional
    { t: 'Anzahl gleicher Hefte → Preis (in €)', xA: 'die Anzahl der Hefte', y: 'der Preis', typ: 'p', s: 1 },
    { t: 'Anzahl der Runden auf der Laufbahn → zurückgelegte Strecke (in m)', xA: 'die Anzahl der Runden', y: 'die Strecke', typ: 'p', s: 1 },
    { t: 'Anzahl gleicher Pakete Mehl → Masse des Mehls (in kg)', xA: 'die Anzahl der Pakete', y: 'die Masse', typ: 'p', s: 1 },
    { t: 'Volumen Wasser (in ℓ) → Masse des Wassers (in kg)', xA: 'das Volumen', y: 'die Masse', typ: 'p', s: 2 },
    { t: 'Seitenlänge eines Quadrats (in cm) → Umfang des Quadrats (in cm)', xA: 'die Seitenlänge', y: 'der Umfang', typ: 'p', s: 3 },
    { t: 'Fahrzeit bei gleichbleibender Geschwindigkeit (in h) → gefahrene Strecke (in km)', xA: 'die Fahrzeit', y: 'die Strecke', typ: 'p', s: 2 },
    // antiproportional
    { t: 'Anzahl gleich starker Pumpen → Zeit zum Leerpumpen eines Beckens (in h)', xA: 'die Anzahl der Pumpen', y: 'die Zeit', typ: 'a', s: 1 },
    { t: 'Geschwindigkeit (in km/h) → Fahrzeit für eine feste Strecke (in h)', xA: 'die Geschwindigkeit', y: 'die Fahrzeit', typ: 'a', s: 2 },
    { t: 'Anzahl der Personen → Kosten pro Person für einen Bus, der insgesamt 600 € kostet', xA: 'die Anzahl der Personen', y: 'der Betrag pro Person', typ: 'a', s: 1 },
    { t: 'Anzahl der Gäste → Anzahl der Kuchenstücke pro Gast (zwei Kuchen werden ganz verteilt)', xA: 'die Anzahl der Gäste', y: 'die Anzahl der Stücke pro Gast', typ: 'a', s: 2 },
    { t: 'Länge eines Rechtecks mit 24 cm² Flächeninhalt (in cm) → Breite (in cm)', xA: 'die Länge', y: 'die Breite', typ: 'a', s: 3 },
    // keins von beiden
    { t: 'Alter eines Kindes (in Jahren) → Körpergröße (in cm)', xA: 'das Alter', y: 'die Körpergröße', typ: 'k', s: 1, je: 'mehr' },
    { t: 'Uhrzeit → Lufttemperatur (in °C)', xA: 'die Uhrzeit', y: 'die Temperatur', typ: 'k', s: 1 },
    { t: 'Anzahl der Muffins im Ofen → Backtemperatur (in °C)', xA: 'die Anzahl der Muffins', y: 'die Backtemperatur', typ: 'k', s: 2 },
    { t: 'Strecke einer Taxifahrt mit Grundgebühr (in km) → Fahrpreis (in €)', xA: 'die Strecke', y: 'der Fahrpreis', typ: 'k', s: 3, je: 'mehr' },
    { t: 'Seitenlänge eines Quadrats (in cm) → Flächeninhalt des Quadrats (in cm²)', xA: 'die Seitenlänge', y: 'der Flächeninhalt', typ: 'k', s: 3, je: 'mehr' },
    { t: 'Anzahl der gelesenen Seiten → Anzahl der Seiten, die noch fehlen (Buch mit 200 Seiten)', xA: 'die Anzahl der gelesenen Seiten', y: 'die Anzahl der fehlenden Seiten', typ: 'k', s: 3, je: 'weniger' },
    { t: 'Alter eines Autos (in Jahren) → Wert des Autos (in €)', xA: 'das Alter', y: 'der Wert', typ: 'k', s: 2, je: 'weniger' },
    { t: 'Anzahl der Eier im Topf → Kochzeit für harte Eier (in min)', xA: 'die Anzahl der Eier', y: 'die Kochzeit', typ: 'k', s: 3 },
  ];
  function begruendungen(a) {
    const r = {
      p: `Verdoppelt man ${a.xA}, so verdoppelt sich auch ${a.y}.`,
      a: `Verdoppelt man ${a.xA}, so halbiert sich ${a.y}.`,
      k: `Verdoppelt man ${a.xA}, so wird ${a.y} weder doppelt so groß noch halb so groß.`,
    };
    const je = a.je === 'weniger' || a.typ === 'a'
      ? `Je größer ${a.xA} ist, desto kleiner ist ${a.y} – das genügt als Begründung.`
      : `Je größer ${a.xA} ist, desto größer ist ${a.y} – das genügt als Begründung.`;
    return { richtig: r[a.typ], alle: [r.p, r.a, r.k, je] };
  }
  const TYPNAME = { p: 'proportional', a: 'antiproportional', k: 'weder proportional noch antiproportional' };
  const ERKLAERUNG = {
    p: 'Zum Doppelten (Dreifachen, …) der Ausgangsgröße gehört das Doppelte (Dreifache, …) der zugeordneten Größe.',
    a: 'Zum Doppelten (Dreifachen, …) der Ausgangsgröße gehört die Hälfte (ein Drittel, …) der zugeordneten Größe.',
    k: 'Beim Verdoppeln der Ausgangsgröße wird die zugeordnete Größe weder doppelt so groß noch halb so groß.',
  };

  function aussagenAufgabe(stufe, typen, frageTyp) {
    const pool = AUSSAGEN.filter((a) => typen.includes(a.typ) && a.s <= Math.max(stufe, 1) && (stufe < 3 || a.s >= 2));
    const a = R.wahl(pool);
    const { richtig, alle } = begruendungen(a);
    const felder = [];
    if (frageTyp === 'p') felder.push(auswahlFest('Ist die Zuordnung proportional', ['ja', 'nein'], a.typ === 'p' ? 0 : 1));
    else if (frageTyp === 'a') felder.push(auswahlFest('Ist die Zuordnung antiproportional', ['ja', 'nein'], a.typ === 'a' ? 0 : 1));
    else felder.push(auswahlFest('Die Zuordnung ist', ['proportional', 'antiproportional', 'keins von beiden'], ['p', 'a', 'k'].indexOf(a.typ)));
    felder.push({ ...auswahl('Begründung', richtig, alle) });
    return {
      frage: `Untersuche die Zuordnung und wähle die passende Begründung.<br><b>${a.t}</b>`,
      felder,
      hinweis: 'Stell dir vor, die Ausgangsgröße (links vom Pfeil) wird verdoppelt. Was passiert dann mit der zugeordneten Größe? „Je mehr …, desto mehr …“ reicht als Begründung nicht aus.',
      loesung: [`Die Zuordnung ist <b>${TYPNAME[a.typ]}</b>.`, richtig, ...(a.typ === 'k' ? [] : [ERKLAERUNG[a.typ]])],
    };
  }

  // =====================================================================
  // K1 Zuordnungen darstellen und ablesen
  // =====================================================================
  const PFEIL = [
    { s: 'An einer Tankstelle hängt der Preis davon ab, wie viele Liter man tankt.', r: 'Volumen (in ℓ) → Preis (in €)', f: ['Preis (in €) → Volumen (in ℓ)', 'Volumen (in €) → Preis (in ℓ)'] },
    { s: 'Bei einer Wanderung wird zu jeder Uhrzeit notiert, wie viele Kilometer man schon gelaufen ist.', r: 'Uhrzeit → zurückgelegte Strecke (in km)', f: ['zurückgelegte Strecke (in km) → Uhrzeit', 'Uhrzeit (in km) → zurückgelegte Strecke'] },
    { s: 'Im Kino kostet jede Karte gleich viel. Der Gesamtpreis hängt von der Anzahl der Karten ab.', r: 'Anzahl der Karten → Gesamtpreis (in €)', f: ['Gesamtpreis (in €) → Anzahl der Karten', 'Preis einer Karte (in €) → Anzahl der Karten'] },
    { s: 'Bei einem Wachstumstest wird jede Woche die Höhe einer Pflanze gemessen.', r: 'Zeit (in Wochen) → Höhe der Pflanze (in cm)', f: ['Höhe der Pflanze (in cm) → Zeit (in Wochen)', 'Zeit (in cm) → Höhe der Pflanze (in Wochen)'] },
    { s: 'Ein Wasserkocher erhitzt Wasser. Jede Minute wird die Temperatur gemessen.', r: 'Zeit (in min) → Temperatur des Wassers (in °C)', f: ['Temperatur des Wassers (in °C) → Zeit (in min)', 'Zeit (in °C) → Temperatur des Wassers (in min)'] },
  ];
  const PFEIL_UMGEKEHRT = [
    { s: 'Wie lange ein Vorrat reicht, hängt davon ab, wie viele Personen ihn verbrauchen.', r: 'Anzahl der Personen → Zeit, die der Vorrat reicht (in Tagen)', f: ['Zeit, die der Vorrat reicht (in Tagen) → Anzahl der Personen', 'Vorrat (in Tagen) → Zeit (in Personen)'] },
    { s: 'Welche Note man in einem Test bekommt, richtet sich nach der Punktzahl.', r: 'Punktzahl → Note', f: ['Note → Punktzahl', 'Test → Note'] },
    { s: 'Wie lange eine Fahrt dauert, hängt bei gleicher Strecke von der Geschwindigkeit ab.', r: 'Geschwindigkeit (in km/h) → Fahrzeit (in h)', f: ['Fahrzeit (in h) → Geschwindigkeit (in km/h)', 'Strecke (in km) → Geschwindigkeit (in km/h)'] },
    { s: 'Die Parkgebühr richtet sich danach, wie lange das Auto im Parkhaus steht.', r: 'Parkdauer (in h) → Parkgebühr (in €)', f: ['Parkgebühr (in €) → Parkdauer (in h)', 'Parkhaus → Parkgebühr (in €)'] },
  ];
  gen['zu-pfeil'] = (stufe) => {
    const p = R.wahl(stufe === 3 ? PFEIL_UMGEKEHRT : stufe === 2 ? [...PFEIL, ...PFEIL_UMGEKEHRT] : PFEIL);
    return {
      frage: `${p.s}<br>Welche Pfeilschreibweise beschreibt diese Zuordnung?`,
      felder: [auswahl('Zuordnung', p.r, p.f)],
      hinweis: 'Links vom Pfeil steht die Ausgangsgröße: die Größe, von der die andere abhängt. Achte auch auf die Einheiten.',
      loesung: [`Richtig ist: <b>${p.r}</b>`, 'Links steht die Größe, von der die andere abhängt (Ausgangsgröße), rechts die zugeordnete Größe – jeweils mit ihrer Einheit.'],
    };
  };

  // Werte ablesen: Tabelle, Stufentarif, Graph
  const TARIFE = [
    { titel: 'Fahrradverleih', d: 'Leihdauer', p: 'Leihgebühr', stufen: [[1, '4,00'], [2, '6,50'], [4, '9,00'], [8, '12,00']], rest: '15,00' },
    { titel: 'Parkhaus', d: 'Parkdauer', p: 'Parkgebühr', stufen: [[1, '1,50'], [2, '2,50'], [3, '3,00'], [5, '3,50']], rest: '4,00' },
    { titel: 'Bootsverleih', d: 'Leihdauer', p: 'Leihgebühr', stufen: [[1, '8,00'], [2, '14,00'], [3, '18,00'], [6, '25,00']], rest: '30,00' },
  ];
  const minText = (m) => (m % 60 === 0 ? `${m / 60} h` : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`);
  gen['zu-ablesen'] = (stufe) => {
    if (stufe === 1) {
      const zeiten = [6, 8, 10, 12, 14, 16, 18, 20];
      let temp;
      do {
        let t = R.int(8, 14);
        temp = zeiten.map((z, i) => (t += i === 0 ? 0 : z <= 14 ? R.int(1, 4) : -R.int(1, 3)));
      } while (new Set(temp).size !== temp.length);
      const i = R.int(1, zeiten.length - 2);
      let j;
      do j = R.int(0, zeiten.length - 1); while (j === i);
      return {
        frage: 'Die Tabelle zeigt die Lufttemperatur an einem Frühlingstag.',
        bild: tabelleHtml('Uhrzeit', 'Temperatur (in °C)', zeiten.map((z, k) => [`${z}.00 Uhr`, temp[k]])),
        felder: [zFeld(`Temperatur um ${zeiten[i]}.00 Uhr`, temp[i], { einheit: '°C' }), zFeld(`Um wie viel Uhr waren es ${temp[j]} °C`, zeiten[j], { einheit: 'Uhr' })],
        hinweis: 'Suche in der linken Spalte die Uhrzeit bzw. in der rechten Spalte die Temperatur.',
        loesung: [`Um ${zeiten[i]}.00 Uhr waren es ${temp[i]} °C.`, `${temp[j]} °C wurden um ${zeiten[j]}.00 Uhr gemessen.`],
      };
    }
    if (stufe === 2) {
      const t = R.wahl(TARIFE);
      const zeilen = [];
      let vorher = 0;
      for (const [h, preis] of t.stufen) {
        zeilen.push([vorher === 0 ? `bis ${h} h` : `über ${vorher} h bis ${h} h`, `${preis} €`]);
        vorher = h;
      }
      zeilen.push([`über ${vorher} h`, `${t.rest} €`]);
      // Dauer in Minuten, nicht genau an einer Grenze
      const grenzen = t.stufen.map(([h]) => h * 60);
      let m;
      do m = R.wahl([20, 30, 40, 45, 50, 75, 80, 90, 100, 105, 130, 150, 170, 200, 220, 250, 280, 320, 400, 450]); while (grenzen.includes(m) || m > grenzen[grenzen.length - 1] + 60);
      const idx = grenzen.findIndex((g) => m <= g);
      const preis = idx < 0 ? t.rest : t.stufen[idx][1];
      const k = R.int(1, t.stufen.length - 1);
      const richtig = zeilen[k][0];
      return {
        frage: `Beim ${t.titel} gelten diese Preise.`,
        bild: tabelleHtml(t.d, t.p, zeilen),
        felder: [
          zFeld(`${t.p} für ${minText(m)}`, preis, { einheit: '€' }),
          auswahl(`Jemand hat ${t.stufen[k][1]} € bezahlt. Wie lange dauerte es`, richtig, zeilen.map((z) => z[0])),
        ],
        hinweis: 'Rechne die Zeit zuerst in Stunden und Minuten um und suche dann die passende Zeile. „Über 1 h bis 2 h“ heißt: länger als 1 Stunde, aber höchstens 2 Stunden.',
        loesung: [`${minText(m)} liegt in der Zeile „${idx < 0 ? zeilen[zeilen.length - 1][0] : zeilen[idx][0]}“: ${preis} €.`, `${t.stufen[k][1]} € gehören zur Zeile „${richtig}“. Die genaue Dauer kann man nicht ablesen, nur den Bereich.`],
      };
    }
    // Stufe 3: Graph eines Temperaturverlaufs (Punkte auf Gitterpunkten, ohne Werte)
    const xs = [0, 2, 4, 6, 8, 10, 12];
    let ys;
    do {
      const max = R.int(2, 4);
      let t = R.int(2, 6);
      ys = xs.map((x, i) => (t = i === 0 ? t : i <= max ? t + R.int(1, 3) : t - R.int(1, 3)));
    } while (Math.max(...ys) > 14 || Math.min(...ys) < 1 || ys.filter((y) => y === Math.max(...ys)).length > 1);
    const iMax = ys.indexOf(Math.max(...ys));
    const i = R.wahl([1, 2, 4, 5].filter((k) => k !== iMax));
    const svg = graphSvg({ xmax: 12, ymax: 16, xTick: 2, yTick: 2, xName: 'Uhrzeit', yName: 'Temperatur (in °C)', xLabel: (x) => `${x + 8}`, polylinie: xs.map((x, k) => [x, ys[k]]) });
    return {
      frage: 'Der Graph zeigt den Temperaturverlauf an einem Tag zwischen 8 Uhr und 20 Uhr. Die Messwerte (alle 2 Stunden) sind durch Linien verbunden.',
      bild: svg,
      felder: [zFeld(`Temperatur um ${xs[i] + 8} Uhr`, ys[i], { einheit: '°C' }), zFeld('Um wie viel Uhr war es am wärmsten', xs[iMax] + 8, { einheit: 'Uhr' })],
      hinweis: 'Gehe auf der Rechtsachse zur Uhrzeit, dann senkrecht nach oben bis zum Graphen und von dort waagerecht zur Hochachse. Ein Kästchen nach oben bedeutet 1 °C.',
      notiz: true,
      loesung: [`Um ${xs[i] + 8} Uhr waren es ${ys[i]} °C.`, `Am höchsten liegt der Graph um ${xs[iMax] + 8} Uhr (${ys[iMax]} °C).`],
    };
  };

  // =====================================================================
  // Koordinatensystem (1. Quadrant) für Graphen
  // =====================================================================
  let clipNr = 0;
  function graphSvg(o) {
    const xmax = o.xmax, ymax = o.ymax;
    const e = o.einheit || 26;
    const l = 46, r = 18, t = 22, b = 40;
    const W = l + xmax * e + r, H = t + ymax * e + b;
    const X = (x) => l + x * e, Y = (y) => t + (ymax - y) * e;
    const clip = 'zu-clip-' + ++clipNr;
    let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Graph">`;
    for (let x = 1; x <= xmax; x++) s += `<line x1="${X(x)}" y1="${Y(0)}" x2="${X(x)}" y2="${Y(ymax)}" class="ks-gitter"/>`;
    for (let y = 1; y <= ymax; y++) s += `<line x1="${X(0)}" y1="${Y(y)}" x2="${X(xmax)}" y2="${Y(y)}" class="ks-gitter"/>`;
    s += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(xmax) + 8}" y2="${Y(0)}" class="ks-achse"/><line x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(ymax) - 8}" class="ks-achse"/>`;
    const xl = o.xLabel || ((x) => String(x * (o.sx || 1)).replace('.', ','));
    const yl = o.yLabel || ((y) => String(y * (o.sy || 1)).replace('.', ','));
    for (let x = 0; x <= xmax; x += o.xTick || 1) s += `<text x="${X(x)}" y="${Y(0) + 16}" class="ks-zahl">${xl(x)}</text>`;
    for (let y = o.yTick || 1; y <= ymax; y += o.yTick || 1) s += `<text x="${X(0) - 6}" y="${Y(y) + 4}" class="ks-zahl ks-links">${yl(y)}</text>`;
    s += `<text x="${X(xmax)}" y="${H - 4}" class="ks-zahl" text-anchor="end">${o.xName}</text>`;
    s += `<text x="${X(0) + 6}" y="${t - 8}" class="ks-zahl" style="text-anchor:start">${o.yName}</text>`;
    s += `<defs><clipPath id="${clip}"><rect x="${X(0)}" y="${Y(ymax)}" width="${xmax * e}" height="${ymax * e}"/></clipPath></defs>`;
    if (o.polylinie) {
      s += `<polyline points="${o.polylinie.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')}" class="ks-graph" clip-path="url(#${clip})"/>`;
      for (const [x, y] of o.polylinie) s += `<circle cx="${X(x)}" cy="${Y(y)}" r="3.5" class="ks-punkt"/>`;
    }
    if (o.f) {
      const pkt = [];
      const x0 = o.fStart ?? 0;
      for (let i = 0; i <= 300; i++) {
        const x = x0 + ((xmax - x0) * i) / 300;
        const y = o.f(x);
        if (y <= ymax + 2) pkt.push(`${X(x).toFixed(1)},${Y(y).toFixed(1)}`);
      }
      s += `<polyline points="${pkt.join(' ')}" class="ks-graph" clip-path="url(#${clip})"/>`;
    }
    for (const p of o.punkte || []) s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4.5" class="ks-punkt"/>`;
    return s + '</svg>';
  }

  // =====================================================================
  // K2 Proportionalität erkennen
  // =====================================================================
  gen['zu-p-kontext'] = (stufe) => aussagenAufgabe(stufe, ['p', 'p', 'k', 'a'], 'p');

  /** Tabelle mit höchstens einer falschen Zeile; Ausgabe für Quotienten- bzw. Produktgleichheit */
  function pruefTabelle(stufe, art) {
    const zeilenzahl = stufe === 1 ? 3 : 4;
    let kon, xs, ys, wert;
    if (art === 'p') {
      // Stufe 1: ganzzahlige Faktoren, damit die Quotienten im Kopf zu rechnen sind
      kon = R.wahl(stufe === 1 ? P_KONTEXTE.filter((k) => ['km', 'ℓ'].includes(k.ye) && !k.geld) : P_KONTEXTE);
      ({ q: wert, xs, ys } = pWerte(kon, zeilenzahl));
    } else {
      kon = R.wahl(A_KONTEXTE.filter((k) => stufe > 1 || !k.geld));
      ({ k: wert, xs, ys } = aWerte(kon, zeilenzahl));
    }
    const fehler = Math.random() < (stufe === 1 ? 0.5 : 0.65);
    const fz = R.int(stufe === 1 ? 0 : 1, zeilenzahl - 1);
    const yAnders = ys.slice();
    if (fehler) {
      // Stufe 1: falscher Wert, aber Quotient/Produkt bleibt „glatt“; sonst kleine Abweichung
      if (art === 'p') {
        const d = stufe === 1 ? xs[fz] : B(R.wahl(kon.geld ? ['0,1', '0,2', '0,5', '1'] : ['0,5', '1', '2']));
        yAnders[fz] = Math.random() < 0.5 && yAnders[fz].vgl(d) > 0 ? yAnders[fz].minus(d) : yAnders[fz].plus(d);
      } else {
        let neu;
        do neu = ys[fz].plus(B(R.wahl(stufe === 1 ? [1, 2, -1] : kon.ganz ? [1, 2, -1] : ['0,5', '1', '2', '-1'])));
        while (neu.vgl(0) <= 0 || stufen1Glatt(neu, xs[fz], stufe));
        yAnders[fz] = neu;
      }
    }
    const geld = kon.geld;
    const tab = tabelleHtml(kopf(kon.x, kon.xe), kopf(kon.y, kon.ye), xs.map((x, i) => [zt(x), zt(yAnders[i], geld)]));
    const werte = xs.map((x, i) => (art === 'p' ? yAnders[i].durch(x) : yAnders[i].mal(x)));
    const op = art === 'p' ? ':' : '\\cdot';
    const rechnung = xs.map((x, i) => $(art === 'p' ? `${zx(yAnders[i], geld)} : ${zx(x)} = ${werteTex(werte[i])}` : `${zx(x)} \\cdot ${zx(yAnders[i], geld)} = ${werteTex(werte[i])}`));
    return { kon, xs, yAnders, fehler, fz, werte, tab, rechnung, wert, op };
  }
  const werteTex = (w) => (stellen(w) <= 4 ? zx(w) : `${zx(B(Math.round(w.zahl() * 100)).durch(100))}\\ldots`);
  function stufen1Glatt(neu, x, stufe) {
    return stufe === 1 && !neu.mal(x).istGanz();
  }

  gen['zu-p-tabelle'] = (stufe) => {
    const t = pruefTabelle(stufe, 'p');
    const name = t.fehler ? 'nicht proportional' : 'proportional';
    if (stufe === 1) {
      return {
        frage: 'Prüfe mit der Quotientengleichheit, ob die Zuordnung proportional ist. Berechne dazu für jede Zeile den Quotienten <i>zugeordnete Größe : Ausgangsgröße</i>.',
        bild: t.tab,
        felder: [...t.xs.map((x, i) => zFeld(`Quotient in Zeile ${i + 1}`, t.werte[i])), auswahlFest('Die Zuordnung ist', ['proportional', 'nicht proportional'], t.fehler ? 1 : 0)],
        hinweis: 'Teile in jeder Zeile den rechten Wert durch den linken. Proportional ist die Zuordnung nur, wenn alle Quotienten gleich sind.',
        notiz: true,
        loesung: [...t.rechnung, t.fehler ? 'Die Quotienten sind nicht alle gleich: Die Zuordnung ist <b>nicht proportional</b>.' : `Alle Quotienten sind gleich (${$(zx(t.wert))}): Die Zuordnung ist <b>proportional</b>.`],
      };
    }
    const optionen = ['Die Zuordnung ist proportional.', ...t.xs.map((x, i) => `Nicht proportional: Zeile ${i + 1} passt nicht.`)];
    return {
      frage: `Prüfe, ob die Zuordnung ${kopf(t.kon.x, t.kon.xe)} → ${kopf(t.kon.y, t.kon.ye)} proportional ist. Wenn nicht: Welche Zeile passt nicht zu den anderen?`,
      bild: t.tab,
      felder: [auswahlFest('Ergebnis', optionen, t.fehler ? t.fz + 1 : 0)],
      hinweis: 'Berechne für jede Zeile den Quotienten (rechter Wert : linker Wert) oder prüfe mit der Vielfachenregel. Die Zeile, deren Quotient anders ist, passt nicht.',
      notiz: true,
      loesung: [...t.rechnung, t.fehler ? `Zeile ${t.fz + 1} hat einen anderen Quotienten: Die Zuordnung ist <b>${name}</b>. Richtig wäre dort ${zt(t.wert.mal(t.xs[t.fz]), t.kon.geld)}${einheitText(t.kon.ye)}.` : `Alle Quotienten sind gleich: Die Zuordnung ist <b>proportional</b> mit dem Faktor ${$(zx(t.wert))}.`],
    };
  };

  // =====================================================================
  // K3 Fehlende Werte bei proportionalen Zuordnungen
  // =====================================================================
  gen['zu-p-dreisatz'] = (stufe) => {
    for (;;) {
      const kon = R.wahl(P_KONTEXTE);
      const q = B(R.wahl(kon.q));
      let x1 = B(R.wahl(kon.xs));
      let x2;
      if (stufe === 1) {
        const m = R.int(2, 5);
        x2 = Math.random() < 0.6 ? x1.mal(m) : x1.durch(m);
      } else {
        x2 = B(R.wahl(kon.xs));
      }
      if (x2.gleich(x1) || stellen(x2) > 2 || x2.vgl(B(kon.xs[kon.xs.length - 1]).mal(2)) > 0) continue;
      const y1 = q.mal(x1), y2 = q.mal(x2);
      if (stellen(y1) > 2 || stellen(y2) > 2) continue;
      if (kon.xe === '' && !x2.istGanz()) continue;
      const geld = kon.geld;
      const rueck = stufe === 3;
      const gesucht = rueck ? x2 : y2;
      const frage = `${kon.satz(zt(x1), zt(y1, geld))} ${rueck ? kon.fx(zt(y2, geld)) : kon.fy(zt(x2))}`;
      const xU = kon.xe ? ' ' + kon.xe : '', yU = kon.ye ? ' ' + kon.ye : '';
      const loesung = rueck
        ? [`Pfeiltabelle: ${zt(y1, geld)}${yU} gehören zu ${zt(x1)}${xU}.`,
          `${$(`${zx(y1, geld)} : ${zx(x1)} = ${zx(q)}`)} – zu 1${xU || ' Stück'} gehören ${zt(q)}${yU}.`,
          `${$(`${zx(y2, geld)} : ${zx(q)} = ${zx(x2)}`)}`, `Ergebnis: <b>${zt(x2)}${xU}</b>`]
        : [`Pfeiltabelle: ${zt(x1)}${xU} → ${zt(y1, geld)}${yU}.`,
          stufe === 1
            ? `${$(zx(x2) + (x2.vgl(x1) > 0 ? `= ${zx(x1)} \\cdot ${zx(x2.durch(x1))}` : `= ${zx(x1)} : ${zx(x1.durch(x2))}`))}, also ${x2.vgl(x1) > 0 ? 'mal' : 'geteilt durch'} ${zt(x2.vgl(x1) > 0 ? x2.durch(x1) : x1.durch(x2))} auch rechts: ${$(`${zx(y2, geld)}`)}`
            : `Erst auf 1${xU || ' Stück'}: ${$(`${zx(y1, geld)} : ${zx(x1)} = ${zx(q)}`)}, dann ${$(`${zx(q)} \\cdot ${zx(x2)} = ${zx(y2, geld)}`)}`,
          `Ergebnis: <b>${zt(y2, geld)}${yU}</b>`];
      return {
        frage,
        felder: [zFeld('Ergebnis', gesucht, { einheit: rueck ? kon.xe || (kon.x.startsWith('Anzahl') ? 'Stück' : '') : kon.ye })],
        hinweis: stufe === 1 ? 'Überlege, mit welcher Zahl du die Ausgangsgröße malnehmen oder durch welche Zahl du sie teilen musst. Mit der zugeordneten Größe machst du dasselbe.' : 'Lege eine Pfeiltabelle an und rechne zuerst auf 1 (Dreisatz). Bei der Rückwärtsfrage teilst du durch den Wert für 1.',
        notiz: true,
        loesung,
      };
    }
  };

  gen['zu-p-pfeiltabelle'] = (stufe) => {
    for (;;) {
      const kon = R.wahl(P_KONTEXTE);
      const q = B(R.wahl(kon.q));
      const x1 = B(R.wahl(kon.xs));
      const y1 = q.mal(x1);
      if (stellen(y1) > 2) continue;
      let xs;
      if (stufe === 1) xs = R.mische([2, 3, 4, '0,5'].map((f) => x1.mal(B(f)))).slice(0, 3);
      else xs = R.mische(kon.xs.map(B).filter((x) => !x.gleich(x1))).slice(0, 3);
      const ys = xs.map((x) => q.mal(x));
      if (ys.some((y) => stellen(y) > 2) || xs.some((x) => stellen(x) > 2)) continue;
      const rueck = stufe === 3 ? R.int(0, 2) : -1;
      const buchst = ['A', 'B', 'C'];
      const zeilen = [[zt(x1), zt(y1, kon.geld)], ...xs.map((x, i) => (i === rueck ? [luecke(buchst[i]), zt(ys[i], kon.geld)] : [zt(x), luecke(buchst[i])]))];
      return {
        frage: `Die Zuordnung ${kopf(kon.x, kon.xe)} → ${kopf(kon.y, kon.ye)} ist proportional. Ergänze die fehlenden Werte.`,
        bild: tabelleHtml(kopf(kon.x, kon.xe), kopf(kon.y, kon.ye), zeilen),
        felder: xs.map((x, i) => zFeld(buchst[i], i === rueck ? x : ys[i], { einheit: i === rueck ? kon.xe : kon.ye })),
        hinweis: stufe === 1 ? 'Vergleiche jeden Wert links mit dem ersten Wert links: das Doppelte, Dreifache, die Hälfte …? Rechts machst du dasselbe.' : 'Rechne zuerst aus, was zu 1 gehört (Quotient aus der ersten Zeile). Für eine fehlende Ausgangsgröße teilst du durch diesen Wert.',
        notiz: true,
        loesung: [`Zu 1${kon.xe ? ' ' + kon.xe : ''} gehören ${$(`${zx(y1, kon.geld)} : ${zx(x1)} = ${zx(q)}`)}${einheitText(kon.ye)}.`,
          ...xs.map((x, i) => `${buchst[i]}: ${i === rueck ? $(`${zx(ys[i], kon.geld)} : ${zx(q)} = ${zx(x)}`) : $(`${zx(q)} \\cdot ${zx(x)} = ${zx(ys[i], kon.geld)}`)}`)],
      };
    }
  };

  // =====================================================================
  // K4 Proportionalitätsfaktor und Zuordnungsvorschrift
  // =====================================================================
  gen['zu-p-faktor'] = (stufe) => {
    const kon = R.wahl(P_KONTEXTE);
    const { q, xs, ys } = pWerte(kon, stufe === 1 ? 3 : 4);
    const felder = [
      zFeld('Proportionalitätsfaktor', q, { einheit: kon.qe }),
      auswahl('Der Proportionalitätsfaktor gibt an', kon.bed, kon.falsch),
    ];
    const qt = zx(q);
    if (stufe === 3) {
      felder.push(auswahl('Zuordnungsvorschrift (x = Ausgangsgröße, y = zugeordnete Größe)', `$y = ${qt} \\cdot x$`, [`$y = x : ${qt}$`, `$y = x + ${qt}$`, `$x = ${qt} \\cdot y$`]));
    }
    return {
      frage: `Die Tabelle gehört zu einer proportionalen Zuordnung. Bestimme den Proportionalitätsfaktor und gib an, was er im Sachzusammenhang bedeutet.${stufe === 3 ? ' Wähle auch die passende Zuordnungsvorschrift.' : ''}`,
      bild: tabelleHtml(kopf(kon.x, kon.xe), kopf(kon.y, kon.ye), xs.map((x, i) => [zt(x), zt(ys[i], kon.geld)])),
      felder,
      hinweis: 'Teile in einer Zeile den rechten Wert durch den linken. Was bedeutet das Ergebnis, wenn links 1 steht?',
      notiz: true,
      loesung: [`${$(`${zx(ys[0], kon.geld)} : ${zx(xs[0])} = ${qt}`)} (in jeder Zeile gleich).`, `Der Faktor ${qt.includes('{') ? $(qt) : qt} ${kon.qe} ist ${kon.bed}.`, ...(stufe === 3 ? [`Zuordnungsvorschrift: ${$(`y = ${qt} \\cdot x`)}`] : [])],
    };
  };

  gen['zu-p-vorschrift'] = (stufe) => {
    const VAR = [['x', 'y'], ['n', 'p'], ['a', 'u'], ['t', 's']];
    for (;;) {
      const [xv, yv] = R.wahl(VAR);
      let q, xs;
      if (stufe === 1) { q = B(R.int(2, 9)); xs = R.mische([1, 2, 3, 4, 5, 6, 8, 10, 12]).slice(0, 3).map(B); }
      else { q = B(R.wahl(['0,4', '1,5', '2,5', '0,8', '3,5', '1,2', '0,6', '4,5'])); xs = R.mische(['0,5', '1,5', '2', '3', '4', '5', '6', '8', '10', '1,2', '2,4'].map(B)).slice(0, 3); }
      const ys = xs.map((x) => q.mal(x));
      if (ys.some((y) => stellen(y) > 2)) continue;
      if (stufe === 3) {
        // Nur ein Wertepaar ist bekannt: erst die Vorschrift, dann rechnen
        const [x0, x1, x2] = xs;
        const [y0, y1, y2] = ys;
        return {
          frage: `Bei einer proportionalen Zuordnung ${$(`${xv} \\to ${yv}`)} gehört zu ${$(`${xv} = ${zx(x0)}`)} der Wert ${$(`${yv} = ${zx(y0)}`)}. Bestimme den Proportionalitätsfaktor ${$('q')}, die Zuordnungsvorschrift und die fehlenden Werte.`,
          felder: [
            zFeld('$q$', q),
            auswahl('Zuordnungsvorschrift', `$${yv} = ${zx(q)} \\cdot ${xv}$`, [`$${yv} = ${zx(q)} + ${xv}$`, `$${xv} = ${zx(q)} \\cdot ${yv}$`, `$${yv} = ${xv} : ${zx(q)}$`]),
            zFeld(`$${yv}$ für $${xv} = ${zx(x1)}$`, y1),
            zFeld(`$${xv}$ für $${yv} = ${zx(y2)}$`, x2),
          ],
          hinweis: `Für den Faktor rechnest du ${$(`q = ${yv} : ${xv}`)}. Bei der letzten Frage ist ${$(yv)} bekannt – dann teilst du durch ${$('q')}.`,
          notiz: true,
          loesung: [$(`q = ${zx(y0)} : ${zx(x0)} = ${zx(q)}`), `Zuordnungsvorschrift: ${$(`${yv} = ${zx(q)} \\cdot ${xv}`)}`, $(`${yv} = ${zx(q)} \\cdot ${zx(x1)} = ${zx(y1)}`), $(`${zx(y2)} = ${zx(q)} \\cdot ${xv} \\;\\Rightarrow\\; ${xv} = ${zx(y2)} : ${zx(q)} = ${zx(x2)}`)],
        };
      }
      const rueck = stufe === 2 ? 2 : -1;
      const buchst = ['A', 'B', 'C'];
      const tab = tabelleHtml($(xv), $(yv), xs.map((x, i) => (i === rueck ? [luecke(buchst[i]), zt(ys[i])] : [zt(x), luecke(buchst[i])])));
      return {
        frage: `Die Zuordnung ist proportional mit der Zuordnungsvorschrift ${$(`${yv} = ${zx(q)} \\cdot ${xv}`)}. Vervollständige die Tabelle.`,
        bild: tab,
        felder: xs.map((x, i) => zFeld(buchst[i], i === rueck ? x : ys[i])),
        hinweis: `Setze den Wert für ${$(xv)} in die Zuordnungsvorschrift ein.${rueck >= 0 ? ` Ist ${$(yv)} gegeben, teilst du durch ${$(zx(q))}.` : ''}`,
        notiz: stufe > 1,
        loesung: xs.map((x, i) => `${buchst[i]}: ${i === rueck ? $(`${xv} = ${zx(ys[i])} : ${zx(q)} = ${zx(x)}`) : $(`${yv} = ${zx(q)} \\cdot ${zx(x)} = ${zx(ys[i])}`)}`),
      };
    }
  };

  // =====================================================================
  // K5 Antiproportionalität erkennen, Gesamtgröße
  // =====================================================================
  gen['zu-a-kontext'] = (stufe) => aussagenAufgabe(stufe, ['a', 'a', 'k', 'p'], 'a');

  gen['zu-a-tabelle'] = (stufe) => {
    const t = pruefTabelle(stufe, 'a');
    const rechnung = t.rechnung;
    if (stufe === 1) {
      return {
        frage: 'Prüfe mit der Produktgleichheit, ob die Zuordnung antiproportional ist. Berechne dazu für jede Zeile das Produkt der beiden Werte.',
        bild: t.tab,
        felder: [...t.xs.map((x, i) => zFeld(`Produkt in Zeile ${i + 1}`, t.werte[i])), auswahlFest('Die Zuordnung ist', ['antiproportional', 'nicht antiproportional'], t.fehler ? 1 : 0)],
        hinweis: 'Multipliziere in jeder Zeile den linken mit dem rechten Wert. Antiproportional ist die Zuordnung nur, wenn alle Produkte gleich sind.',
        notiz: true,
        loesung: [...rechnung, t.fehler ? 'Die Produkte sind nicht alle gleich: Die Zuordnung ist <b>nicht antiproportional</b>.' : `Alle Produkte sind gleich (${zt(t.wert)}): Die Zuordnung ist <b>antiproportional</b>.`],
      };
    }
    const optionen = ['Die Zuordnung ist antiproportional.', ...t.xs.map((x, i) => `Nicht antiproportional: Zeile ${i + 1} passt nicht.`)];
    return {
      frage: `Prüfe, ob die Zuordnung ${kopf(t.kon.x, t.kon.xe)} → ${kopf(t.kon.y, t.kon.ye)} antiproportional ist. Wenn nicht: Welche Zeile passt nicht zu den anderen?`,
      bild: t.tab,
      felder: [auswahlFest('Ergebnis', optionen, t.fehler ? t.fz + 1 : 0)],
      hinweis: 'Berechne für jede Zeile das Produkt der beiden Werte. Die Zeile mit einem anderen Produkt passt nicht.',
      notiz: true,
      loesung: [...rechnung, t.fehler ? `Zeile ${t.fz + 1} hat ein anderes Produkt: Die Zuordnung ist <b>nicht antiproportional</b>. Richtig wäre dort ${zt(t.wert.durch(t.xs[t.fz]), t.kon.geld)}${einheitText(t.kon.ye)}.` : `Alle Produkte sind gleich (${zt(t.wert)}): Die Zuordnung ist <b>antiproportional</b>.`],
    };
  };

  gen['zu-a-gesamt'] = (stufe) => {
    const kon = R.wahl(A_KONTEXTE);
    const { k, xs, ys } = aWerte(kon, stufe === 3 ? 4 : 3);
    const zeilen = xs.map((x, i) => [zt(x), zt(ys[i], kon.geld)]);
    const felder = [zFeld('Gesamtgröße (Produkt)', k, { einheit: kon.ke }), auswahl('Die Gesamtgröße gibt an', kon.bed, kon.falsch)];
    let extra = [];
    if (stufe >= 2) {
      // Zuordnungsvorschrift in Worten: zugeordnete Größe = Gesamtgröße : Ausgangsgröße (keine feste Schreibweise)
      const kt = zt(k);
      felder.push(auswahl('So berechnet man die zugeordnete Größe', `${kon.y} = ${kt} : ${kon.x}`, [`${kon.y} = ${kt} · ${kon.x}`, `${kon.y} = ${kon.x} : ${kt}`, `${kon.y} = ${kt} − ${kon.x}`]));
      extra.push(`Zuordnungsvorschrift: ${kon.y} = ${kt} : ${kon.x} (zugeordnete Größe = Gesamtgröße : Ausgangsgröße)`);
    }
    if (stufe === 3) {
      // letzte Zeile: Ausgangsgröße fehlt
      zeilen[3] = [luecke('A'), zt(ys[3], kon.geld)];
      felder.push(zFeld('A', xs[3], { einheit: kon.xe }));
      extra.push(`A: ${$(`${zx(k)} : ${zx(ys[3], kon.geld)} = ${zx(xs[3])}`)}`);
    }
    return {
      frage: `Die Zuordnung ${kopf(kon.x, kon.xe)} → ${kopf(kon.y, kon.ye)} ist antiproportional. Bestimme die Gesamtgröße und gib an, was sie hier bedeutet.${stufe >= 2 ? ' Wähle die passende Zuordnungsvorschrift.' : ''}${stufe === 3 ? ' Ergänze auch den fehlenden Wert.' : ''}`,
      bild: tabelleHtml(kopf(kon.x, kon.xe), kopf(kon.y, kon.ye), zeilen),
      felder,
      hinweis: 'Multipliziere in einer vollständigen Zeile die beiden Werte. Überlege, was herauskommt, wenn links 1 steht.',
      notiz: true,
      loesung: [`${$(`${zx(xs[0])} \\cdot ${zx(ys[0], kon.geld)} = ${zx(k)}`)} (in jeder Zeile gleich).`, `Die Gesamtgröße ${zt(k)} ${kon.ke} gibt an: ${kon.bed}.`, ...extra],
    };
  };

  // =====================================================================
  // K6 Fehlende Werte bei antiproportionalen Zuordnungen
  // =====================================================================
  gen['zu-a-pfeiltabelle'] = (stufe) => {
    for (;;) {
      const kon = R.wahl(A_KONTEXTE);
      const k = B(R.wahl(kon.k));
      const x1 = B(R.wahl(kon.xs));
      const y1 = k.durch(x1);
      let xs;
      if (stufe === 1) xs = R.mische([2, 3, 4, '0,5'].map((f) => x1.mal(B(f)))).slice(0, 3);
      else xs = R.mische(kon.xs.map(B).filter((x) => !x.gleich(x1))).slice(0, 3);
      const ys = xs.map((x) => k.durch(x));
      const ok = (y) => (kon.ganz ? y.istGanz() : stellen(y) <= (kon.geld ? 2 : 1));
      if (![y1, ...ys].every(ok) || xs.some((x) => !x.istGanz())) continue;
      const rueck = stufe === 3 ? R.int(0, 2) : -1;
      const buchst = ['A', 'B', 'C'];
      const zeilen = [[zt(x1), zt(y1, kon.geld)], ...xs.map((x, i) => (i === rueck ? [luecke(buchst[i]), zt(ys[i], kon.geld)] : [zt(x), luecke(buchst[i])]))];
      return {
        frage: `Die Zuordnung ${kopf(kon.x, kon.xe)} → ${kopf(kon.y, kon.ye)} ist antiproportional. Ergänze die fehlenden Werte.`,
        bild: tabelleHtml(kopf(kon.x, kon.xe), kopf(kon.y, kon.ye), zeilen),
        felder: xs.map((x, i) => zFeld(buchst[i], i === rueck ? x : ys[i], { einheit: i === rueck ? kon.xe : kon.ye })),
        hinweis: stufe === 1 ? 'Wird der Wert links verdoppelt (verdreifacht, …), so wird der Wert rechts halbiert (gedrittelt, …) – und umgekehrt.' : 'Berechne zuerst die Gesamtgröße (Produkt der ersten Zeile). Dann gilt: zugeordnete Größe = Gesamtgröße : Ausgangsgröße (und umgekehrt).',
        notiz: true,
        loesung: [`Gesamtgröße: ${$(`${zx(x1)} \\cdot ${zx(y1, kon.geld)} = ${zx(k)}`)}`,
          ...xs.map((x, i) => `${buchst[i]}: ${i === rueck ? $(`${zx(k)} : ${zx(ys[i], kon.geld)} = ${zx(x)}`) : $(`${zx(k)} : ${zx(x)} = ${zx(ys[i], kon.geld)}`)}`)],
      };
    }
  };

  gen['zu-a-sachaufgabe'] = (stufe) => {
    if (stufe === 3) return restarbeit();
    for (;;) {
      const kon = R.wahl(A_KONTEXTE);
      const k = B(R.wahl(kon.k));
      const x1 = B(R.wahl(kon.xs));
      let x2;
      if (stufe === 1) x2 = x1.mal(R.wahl([2, 3, 4])).durch(R.wahl([1, 1, 2]));
      else x2 = B(R.wahl(kon.xs));
      if (x2.gleich(x1) || !x2.istGanz()) continue;
      const y1 = k.durch(x1), y2 = k.durch(x2);
      const ok = (y) => (kon.ganz ? y.istGanz() : stellen(y) <= (kon.geld ? 2 : 1));
      if (!ok(y1) || !ok(y2)) continue;
      const rueck = stufe === 2 && Math.random() < 0.4;
      const yU = einheitText(kon.ye), xU = einheitText(kon.xe);
      return {
        frage: `${kon.satz(zt(x1), zt(y1, kon.geld))} ${rueck ? kon.fx(zt(y2, kon.geld)) : kon.fy(zt(x2))}`,
        felder: [zFeld('Ergebnis', rueck ? x2 : y2, { einheit: rueck ? kon.xe : kon.ye })],
        hinweis: 'Je mehr …, desto weniger …: Prüfe, ob die Zuordnung antiproportional ist. Dann bleibt das Produkt (die Gesamtgröße) gleich.',
        notiz: true,
        loesung: [`Die Zuordnung ${kon.x} → ${kon.y} ist antiproportional.`, `Gesamtgröße: ${$(`${zx(x1)} \\cdot ${zx(y1, kon.geld)} = ${zx(k)}`)}`,
          rueck ? $(`${zx(k)} : ${zx(y2, kon.geld)} = ${zx(x2)}`) : $(`${zx(k)} : ${zx(x2)} = ${zx(y2, kon.geld)}`),
          `Ergebnis: <b>${rueck ? zt(x2) + xU : zt(y2, kon.geld) + yU}</b>`],
      };
    }
  };

  /** Stufe 3: Ein Teil der Arbeit ist schon erledigt, dann ändert sich die Anzahl */
  function restarbeit() {
    const ARTEN = [
      { wer: 'Personen', wem: 'Personen', was: 'Der Lebensmittelvorrat auf einem Segelschiff', einheit: 'Tage', satz: (n, d) => `Der Lebensmittelvorrat auf einem Segelschiff reicht für ${n} Personen ${d} Tage.`, aenderung: (t, m, mehr) => `Nach ${t} Tagen ${mehr ? `kommen ${m} Personen an Bord` : `gehen ${m} Personen von Bord`}.`, frage: 'Wie viele Tage reicht der restliche Vorrat jetzt noch?', ke: 'Personentage' },
      { wer: 'Maler', wem: 'Malern', was: 'Das Streichen einer Schule', einheit: 'Tage', satz: (n, d) => `${n} Maler brauchen gemeinsam ${d} Tage, um eine Schule zu streichen.`, aenderung: (t, m, mehr) => `Nach ${t} Tagen ${mehr ? `kommen ${m} Maler dazu` : `fallen ${m} Maler wegen Krankheit aus`}.`, frage: 'Wie viele Tage brauchen sie jetzt noch für den Rest?', ke: 'Malertage' },
      { wer: 'Bagger', wem: 'Baggern', was: 'Das Ausheben einer Baugrube', einheit: 'Wochen', satz: (n, d) => `${n} gleiche Bagger brauchen ${d} Wochen, um eine große Baugrube auszuheben.`, aenderung: (t, m, mehr) => `Nach ${t} Wochen ${mehr ? `kommen ${m} weitere Bagger dazu` : `werden ${m} Bagger auf einer anderen Baustelle gebraucht`}.`, frage: 'Wie viele Wochen dauert es jetzt noch?', ke: 'Baggerwochen' },
    ];
    for (;;) {
      const a = R.wahl(ARTEN);
      const n = a.wer === 'Personen' ? R.wahl([8, 10, 12, 15, 16, 20, 24]) : R.int(2, 8);
      const d = R.int(6, 24);
      const t = R.int(1, d - 3);
      const mehr = Math.random() < 0.5;
      if (n < 3) continue;
      const m = mehr ? R.int(2, n) : R.int(2, Math.floor(n / 2));
      const neu = mehr ? n + m : n - m;
      const rest = B(n * (d - t));
      const dauer = rest.durch(neu);
      if (!dauer.mal(2).istGanz()) continue;
      return {
        frage: `${a.satz(n, d)} ${a.aenderung(t, m, mehr)} ${a.frage}`,
        felder: [zFeld(`Gesamtgröße für den Rest (${a.ke})`, rest), zFeld('Ergebnis', dauer, { einheit: a.einheit })],
        hinweis: `Betrachte nur den Rest: Nach ${t} ${a.einheit} würde es mit ${n} ${a.wem} noch ${d - t} ${a.einheit} dauern. Rechne damit die Gesamtgröße für den Rest aus.`,
        notiz: true,
        loesung: [`Mit ${n} ${a.wem} würde der Rest noch ${d - t} ${a.einheit} dauern.`, `Rest: ${$(`${n} \\cdot ${d - t} = ${zx(rest)}`)} ${a.ke}.`, `Jetzt sind es ${neu} ${a.wer}: ${$(`${zx(rest)} : ${neu} = ${zx(dauer)}`)}`, `Ergebnis: <b>${zt(dauer)} ${a.einheit}</b>`],
      };
    }
  }

  // =====================================================================
  // K7 Unterscheiden: proportional, antiproportional, keins von beiden
  // =====================================================================
  gen['zu-m-kontext'] = (stufe) => aussagenAufgabe(stufe, ['p', 'a', 'k'], 'm');

  gen['zu-m-tabelle'] = (stufe) => {
    for (;;) {
      const typ = R.wahl(['p', 'a', 'k']);
      let xs, ys, art = '';
      if (typ === 'p') {
        const q = B(stufe === 1 ? R.int(2, 9) : R.wahl(['1,5', '2,5', '0,4', '1,2', '3,5', '0,8']));
        xs = R.mische([1, 2, 3, 4, 5, 6, 8, 10, 12]).slice(0, 4).sort((a, b) => a - b).map(B);
        ys = xs.map((x) => q.mal(x));
      } else if (typ === 'a') {
        const k = B(R.wahl([24, 36, 48, 60, 72, 120]));
        xs = R.mische([1, 2, 3, 4, 5, 6, 8, 10, 12].filter((x) => k.durch(x).istGanz() || stufe > 1)).slice(0, 4).sort((a, b) => a - b).map(B);
        ys = xs.map((x) => k.durch(x));
      } else {
        xs = R.mische([1, 2, 3, 4, 5, 6, 8, 10]).slice(0, 4).sort((a, b) => a - b).map(B);
        art = R.wahl(stufe === 1 ? ['plus', 'summe'] : ['plus', 'summe', 'quadrat']);
        if (art === 'plus') { const m = R.int(2, 5), b = R.int(1, 6); ys = xs.map((x) => x.mal(m).plus(b)); }
        else if (art === 'summe') { const c = R.int(12, 20); ys = xs.map((x) => B(c).minus(x)); }
        else ys = xs.map((x) => x.mal(x));
      }
      if (ys.some((y) => stellen(y) > 2 || y.vgl(0) <= 0)) continue;
      const reihen = R.mische(xs.map((x, i) => [x, ys[i]]));
      const tab = tabelleHtml('x', 'y', reihen.map(([x, y]) => [zt(x), zt(y)]));
      const qs = reihen.map(([x, y]) => y.durch(x)), ps = reihen.map(([x, y]) => x.mal(y));
      const rechnung = [
        `Quotienten ${$('y : x')}: ${reihen.map(([x, y], i) => $(`${zx(y)} : ${zx(x)} = ${werteTex(qs[i])}`)).join(', ')}`,
        `Produkte ${$('x \\cdot y')}: ${reihen.map(([x, y], i) => $(`${zx(x)} \\cdot ${zx(y)} = ${zx(ps[i])}`)).join(', ')}`,
      ];
      return {
        frage: 'Ist die Zuordnung $x \\to y$ proportional, antiproportional oder keins von beiden?',
        bild: tab,
        felder: [auswahlFest('Die Zuordnung ist', ['proportional', 'antiproportional', 'keins von beiden'], ['p', 'a', 'k'].indexOf(typ))],
        hinweis: 'Berechne die Quotienten y : x und die Produkte x · y. Sind alle Quotienten gleich, ist die Zuordnung proportional; sind alle Produkte gleich, ist sie antiproportional.',
        notiz: true,
        loesung: [...rechnung, typ === 'p' ? 'Alle Quotienten sind gleich: <b>proportional</b>.' : typ === 'a' ? 'Alle Produkte sind gleich: <b>antiproportional</b>.' : `Weder die Quotienten noch die Produkte sind alle gleich: <b>keins von beiden</b>.${art === 'summe' ? ' (Hier ist die Summe x + y immer gleich – „je mehr, desto weniger“ allein heißt nicht antiproportional.)' : ''}`],
      };
    }
  };

  gen['zu-m-sachaufgabe'] = (stufe) => {
    if (stufe === 3 && Math.random() < 0.3) {
      const FALLEN = [
        () => { const n = R.int(2, 4), t = R.wahl([8, 10, 12]), m = n * R.int(2, 3); return { f: `${n} Eier werden in einem Topf in ${t} Minuten hart gekocht. Wie lange dauert es, wenn ${m} Eier gleichzeitig im (großen) Topf liegen?`, w: t, e: 'min', l: 'Die Eier kochen gleichzeitig. Die Kochzeit hängt nicht von der Anzahl der Eier ab.' }; },
        () => { const n = R.int(2, 4), t = R.int(2, 4), m = n * 2; return { f: `${n} T-Shirts trocknen auf der Wäscheleine in ${t} Stunden. Wie lange brauchen ${m} T-Shirts, die gleichzeitig auf der Leine hängen?`, w: t, e: 'h', l: 'Alle T-Shirts trocknen gleichzeitig. Die Zeit hängt nicht von der Anzahl ab.' }; },
        () => { const t = R.wahl([90, 100, 110]), n = R.wahl([2, 3]); return { f: `Ein Orchester mit 40 Musikern spielt eine Sinfonie in ${t} Minuten. Wie lange brauchen ${40 * n} Musiker für dieselbe Sinfonie?`, w: t, e: 'min', l: 'Die Spieldauer hängt nicht davon ab, wie viele Musiker mitspielen.' }; },
      ];
      const fa = R.wahl(FALLEN)();
      return {
        frage: fa.f,
        felder: [auswahlFest('Die Zuordnung ist', ['proportional', 'antiproportional', 'keins von beiden'], 2), zFeld('Ergebnis', fa.w, { einheit: fa.e })],
        hinweis: 'Überlege genau, ob sich die Zeit überhaupt ändert, wenn es mehr werden.',
        loesung: [fa.l, `Die Zuordnung ist <b>weder proportional noch antiproportional</b>. Ergebnis: <b>${fa.w} ${fa.e}</b>.`],
      };
    }
    for (;;) {
      const prop = Math.random() < 0.5;
      const kon = R.wahl(prop ? P_KONTEXTE : A_KONTEXTE);
      let x1, y1, x2, y2;
      if (prop) {
        const q = B(R.wahl(kon.q));
        x1 = B(R.wahl(kon.xs)); x2 = B(R.wahl(kon.xs));
        y1 = q.mal(x1); y2 = q.mal(x2);
        if (stellen(y1) > 2 || stellen(y2) > 2) continue;
      } else {
        const k = B(R.wahl(kon.k));
        x1 = B(R.wahl(kon.xs)); x2 = B(R.wahl(kon.xs));
        y1 = k.durch(x1); y2 = k.durch(x2);
        const ok = (y) => (kon.ganz ? y.istGanz() : stellen(y) <= (kon.geld ? 2 : 1));
        if (!ok(y1) || !ok(y2)) continue;
      }
      if (x1.gleich(x2) || (stufe === 1 && !(x2.durch(x1).istGanz() || x1.durch(x2).istGanz()))) continue;
      const g = kon.geld;
      const loesung = prop
        ? [`Zum Doppelten der Ausgangsgröße gehört hier das Doppelte: <b>proportional</b>.`, $(`${zx(y1, g)} : ${zx(x1)} = ${zx(y1.durch(x1))}`), $(`${zx(y1.durch(x1))} \\cdot ${zx(x2)} = ${zx(y2, g)}`), `Ergebnis: <b>${zt(y2, g)}${einheitText(kon.ye)}</b>`]
        : [`Zum Doppelten der Ausgangsgröße gehört hier die Hälfte: <b>antiproportional</b>.`, $(`${zx(x1)} \\cdot ${zx(y1, g)} = ${zx(x1.mal(y1))}`), $(`${zx(x1.mal(y1))} : ${zx(x2)} = ${zx(y2, g)}`), `Ergebnis: <b>${zt(y2, g)}${einheitText(kon.ye)}</b>`];
      return {
        frage: `${kon.satz(zt(x1), zt(y1, g))} ${kon.fy(zt(x2))}`,
        felder: [auswahlFest('Die Zuordnung ist', ['proportional', 'antiproportional', 'keins von beiden'], prop ? 0 : 1), zFeld('Ergebnis', y2, { einheit: kon.ye })],
        hinweis: 'Entscheide zuerst: Gehört zum Doppelten das Doppelte (proportional) oder die Hälfte (antiproportional)? Rechne dann mit dem Quotienten bzw. dem Produkt.',
        notiz: true,
        loesung,
      };
    }
  };

  // =====================================================================
  // K8 Graphen
  // =====================================================================
  gen['zu-graph'] = (stufe) => {
    const typen = stufe === 1 ? ['p', 'a', 'g', 'k'] : ['p', 'a', 'p', 'a', 'g'];
    for (;;) {
      const typ = R.wahl(typen);
      const sx = R.wahl([1, 2]), sy = R.wahl([1, 2, 5]);
      let f, punkt, wert, frageWert;
      const o = { xmax: 12, ymax: 12, xTick: 2, yTick: 2, sx, sy, xName: 'x', yName: 'y' };
      if (typ === 'p') {
        const [px, py] = R.wahl([[2, 3], [3, 2], [4, 3], [2, 5], [4, 6], [3, 4], [2, 1], [4, 1], [5, 3], [3, 5], [4, 10], [5, 10], [2, 6]]);
        f = (x) => (py / px) * x;
        punkt = [px, py];
      } else if (typ === 'a') {
        const [px, py] = R.wahl([[2, 6], [3, 4], [2, 8], [4, 4], [3, 6], [4, 5], [2, 10], [6, 4], [5, 4]]);
        f = (x) => (px * py) / x;
        o.fStart = (px * py) / 13;
        punkt = [px, py];
      } else if (typ === 'g') {
        const m = R.wahl([0.5, 1, 1.5]), b = R.int(2, 5);
        f = (x) => m * x + b;
        punkt = [2, 2 * m + b];
        if (!Number.isInteger(punkt[1])) continue;
      } else {
        f = (x) => (x * x) / R.wahl([8, 12]);
        punkt = [4, f(4)];
      }
      o.f = f;
      const name = { p: 'proportional', a: 'antiproportional', g: 'keins von beiden', k: 'keins von beiden' }[typ];
      const richtig = ['proportional', 'antiproportional', 'keins von beiden'].indexOf(name);
      const felder = [auswahlFest('Die Zuordnung ist', ['proportional', 'antiproportional', 'keins von beiden'], richtig)];
      const loesung = [
        typ === 'p' ? 'Der Graph ist eine Ursprungsgerade (eine Gerade durch den Ursprung): <b>proportional</b>.'
          : typ === 'a' ? 'Der Graph ist eine Hyperbel: Er fällt, kommt der x-Achse immer näher, berührt sie aber nie. <b>Antiproportional</b>.'
            : typ === 'g' ? 'Der Graph ist zwar eine Gerade, geht aber nicht durch den Ursprung: <b>keins von beiden</b>.'
              : 'Der Graph ist keine Gerade durch den Ursprung und keine Hyperbel: <b>keins von beiden</b>.',
      ];
      if (stufe >= 2 && (typ === 'p' || typ === 'a')) {
        const X = B(punkt[0] * sx), Y = B(punkt[1] * sy);
        o.punkte = [punkt];
        if (typ === 'p') {
          const q = Y.durch(X);
          if (stellen(q) > 2) continue;
          felder.push(zFeld('Proportionalitätsfaktor q (lies dazu den roten Punkt ab)', q));
          loesung.push(`Roter Punkt: ${$(`(${zx(X)} \\mid ${zx(Y)})`)}, also ${$(`q = ${zx(Y)} : ${zx(X)} = ${zx(q)}`)}.`);
          if (stufe === 3) {
            const x3 = B(R.wahl([15, 20, 25, 30, 40, 50]));
            felder.push(zFeld(`$y$ für $x = ${zx(x3)}$ (außerhalb des Bildes)`, q.mal(x3)));
            loesung.push($(`y = ${zx(q)} \\cdot ${zx(x3)} = ${zx(q.mal(x3))}`));
          }
        } else {
          const k = X.mal(Y);
          felder.push(zFeld('Gesamtgröße (lies dazu den roten Punkt ab)', k));
          loesung.push(`Roter Punkt: ${$(`(${zx(X)} \\mid ${zx(Y)})`)}, also ${$(`${zx(X)} \\cdot ${zx(Y)} = ${zx(k)}`)}.`);
          if (stufe === 3) {
            const kand = [16, 20, 25, 30, 40, 50, 60, 80, 100].map(B).filter((x) => stellen(k.durch(x)) <= 2);
            if (!kand.length) continue;
            const x3 = R.wahl(kand);
            felder.push(zFeld(`$y$ für $x = ${zx(x3)}$ (außerhalb des Bildes)`, k.durch(x3)));
            loesung.push($(`y = ${zx(k)} : ${zx(x3)} = ${zx(k.durch(x3))}`));
          }
        }
      }
      return {
        frage: `Gehört der Graph zu einer proportionalen, einer antiproportionalen oder zu keiner der beiden Zuordnungen?${felder.length > 1 ? ' Beachte die Einteilung der Achsen.' : ''}`,
        bild: graphSvg(o),
        felder,
        hinweis: 'Proportional: Ursprungsgerade. Antiproportional: Hyperbel – sie fällt und kommt den Achsen immer näher. Lies Punkte nur an Gitterpunkten ab und achte darauf, wofür ein Kästchen steht.',
        notiz: stufe > 1,
        loesung,
      };
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
