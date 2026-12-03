/*
 * Thema: Proportionale und antiproportionale Zuordnungen (Klasse 7) – Übungen zum laufenden Unterricht
 *
 * Aufbau wie mathematik/klasse-7/rationale-zahlen/thema.js, aber ohne Checkliste (einschaetzung: false):
 * Die Zeilen sind ein Entwurf für den späteren Kompetenzbogen zur Klassenarbeit. Verweise auf Buch,
 * Notizbuch und Realmath werden erst zur Klassenarbeit ergänzt.
 * Grundlage: AB 05 bis AB 12 und die OneNote-Seiten „Einstieg Antiproportionale Zuordnung“ und
 * „Übungen antiproportionale Zuordnungen“ (Kurs Ma 7a 2026/27).
 *   uebungen   Generatoren aus assets/js/generatoren/zuordnungen.js
 *   zusatz     true = noch mit der Lehrkraft abzustimmen
 */
(function (global) {
  'use strict';
  global.UM.thema = {
    id: 'mathematik-7-zuordnungen',
    fach: 'Mathematik',
    stufe: 'Klasse 7',
    titel: 'Proportionale und antiproportionale Zuordnungen',
    untertitel: 'Übungen zum Unterricht',
    kurs: 'Ma 7a 2026/27',
    einschaetzung: false,
    test: { anzahlProKompetenz: 1, stufen: [2, 2, 3] },
    kompetenzen: [
      {
        id: 'darstellen',
        zeilen: ['Ich kann eine Zuordnung in Pfeilschreibweise angeben und Werte aus Tabellen und Graphen ablesen.'],
        uebungen: [
          { gen: 'zu-pfeil', titel: 'Welche Pfeilschreibweise passt?' },
          { gen: 'zu-ablesen', titel: 'Werte aus Tabellen und Graphen ablesen' },
        ],
      },
      {
        id: 'proportional-erkennen',
        zeilen: [
          'Ich kann mit der Vielfachenregel begründen, ob eine Zuordnung proportional ist, und …',
          '… ich kann mit der Quotientengleichheit prüfen, ob eine Tabelle zu einer proportionalen Zuordnung gehört.',
        ],
        uebungen: [
          { gen: 'zu-p-kontext', titel: 'Proportional oder nicht? Begründe.' },
          { gen: 'zu-p-tabelle', titel: 'Tabellen mit der Quotientengleichheit prüfen' },
        ],
      },
      {
        id: 'proportional-berechnen',
        zeilen: ['Ich kann fehlende Werte einer proportionalen Zuordnung mit einer Pfeiltabelle oder dem Dreisatz berechnen.'],
        uebungen: [
          { gen: 'zu-p-pfeiltabelle', titel: 'Tabellen ergänzen' },
          { gen: 'zu-p-dreisatz', titel: 'Sachaufgaben mit dem Dreisatz' },
        ],
      },
      {
        id: 'proportionalitaetsfaktor',
        zeilen: [
          'Ich kann den Proportionalitätsfaktor berechnen und seine Bedeutung im Sachzusammenhang angeben und …',
          '… ich kann die Zuordnungsvorschrift y = q · x aufstellen und damit Werte berechnen.',
        ],
        uebungen: [
          { gen: 'zu-p-faktor', titel: 'Proportionalitätsfaktor und seine Bedeutung' },
          { gen: 'zu-p-vorschrift', titel: 'Mit der Zuordnungsvorschrift rechnen' },
        ],
      },
      {
        id: 'antiproportional-erkennen',
        zeilen: [
          'Ich kann begründen, ob eine Zuordnung antiproportional ist, und mit der Produktgleichheit eine Tabelle prüfen und …',
          '… ich kann die Gesamtgröße berechnen und ihre Bedeutung im Sachzusammenhang angeben.',
        ],
        uebungen: [
          { gen: 'zu-a-kontext', titel: 'Antiproportional oder nicht? Begründe.' },
          { gen: 'zu-a-tabelle', titel: 'Tabellen mit der Produktgleichheit prüfen' },
          { gen: 'zu-a-gesamt', titel: 'Gesamtgröße und ihre Bedeutung' },
        ],
      },
      {
        id: 'antiproportional-berechnen',
        zeilen: ['Ich kann fehlende Werte einer antiproportionalen Zuordnung mit einer Pfeiltabelle oder über die Gesamtgröße berechnen und Sachaufgaben lösen.'],
        uebungen: [
          { gen: 'zu-a-pfeiltabelle', titel: 'Tabellen ergänzen' },
          { gen: 'zu-a-sachaufgabe', titel: 'Sachaufgaben (rot: wenn sich mittendrin etwas ändert)' },
        ],
      },
      {
        id: 'unterscheiden',
        zeilen: ['Ich kann entscheiden, ob eine Zuordnung proportional, antiproportional oder keins von beiden ist, und passend rechnen.'],
        uebungen: [
          { gen: 'zu-m-kontext', titel: 'Proportional, antiproportional oder keins von beiden?' },
          { gen: 'zu-m-tabelle', titel: 'Tabellen untersuchen' },
          { gen: 'zu-m-sachaufgabe', titel: 'Vermischte Sachaufgaben' },
        ],
      },
      {
        id: 'graphen',
        zusatz: true,
        zeilen: ['Ich kann am Graphen erkennen, ob eine Zuordnung proportional oder antiproportional ist, und Werte daraus bestimmen.'],
        uebungen: [{ gen: 'zu-graph', titel: 'Graphen untersuchen' }],
      },
    ],
  };
})(typeof window !== 'undefined' ? window : globalThis);
