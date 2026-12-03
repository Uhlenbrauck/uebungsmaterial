/*
 * Thema: Proportionale und antiproportionale Zuordnungen (Klasse 7) – Übungen zum laufenden Unterricht
 *
 * Aufbau wie mathematik/klasse-7/rationale-zahlen/thema.js, aber ohne Checkliste (einschaetzung: false):
 * Die Zeilen folgen dem Zuordnungsteil des Kompetenzbogens „K 02“ aus dem Vorjahr und sind ein Entwurf
 * für den Kompetenzbogen zur Klassenarbeit. Verweise auf Buch, Notizbuch und Realmath kommen erst zur Klassenarbeit.
 * Grundlage: AB 05 bis AB 12 und die OneNote-Seiten „Einstieg Antiproportionale Zuordnung“ und
 * „Übungen antiproportionale Zuordnungen“ (Kurs Ma 7a 2026/27).
 *   uebungen   Generatoren aus assets/js/generatoren/zuordnungen.js
 *   zusatz     true = steht nicht auf dem Kompetenzbogen des Vorjahres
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
        id: 'zuordnung',
        zeilen: [
          'Ich kann erklären, was eine Zuordnung ist und …',
          '… ich kenne die Darstellung von Zuordnungen als Tabelle, Diagramm und Zuordnungsvorschrift.',
        ],
        uebungen: [
          { gen: 'zu-pfeil', titel: 'Welche Pfeilschreibweise passt?' },
          { gen: 'zu-ablesen', titel: 'Werte aus Tabellen und Graphen ablesen' },
        ],
      },
      {
        id: 'quotientengleichheit',
        zeilen: ['Ich kann Zuordnungen auf Proportionalität mit Hilfe der Quotientengleichheit untersuchen.'],
        uebungen: [
          { gen: 'zu-p-tabelle', titel: 'Tabellen mit der Quotientengleichheit prüfen' },
          { gen: 'zu-p-kontext', titel: 'Proportional oder nicht? Begründe.' },
        ],
      },
      {
        id: 'proportionalitaetsfaktor',
        zeilen: [
          'Ich weiß, wie man den Proportionalitätsfaktor einer proportionalen Zuordnung bestimmt und …',
          '… wie man mit dem Proportionalitätsfaktor die Zuordnungsvorschrift angibt.',
          'Ich kann die Bedeutung des Proportionalitätsfaktors in Sachaufgaben angeben.',
        ],
        uebungen: [
          { gen: 'zu-p-faktor', titel: 'Proportionalitätsfaktor und seine Bedeutung' },
          { gen: 'zu-p-vorschrift', titel: 'Mit der Zuordnungsvorschrift rechnen' },
        ],
      },
      {
        id: 'proportional-dreisatz',
        zusatz: true,
        zeilen: ['Ich kann Werte bei proportionalen Zuordnungen mit Hilfe von Dreisatztabellen berechnen.'],
        uebungen: [
          { gen: 'zu-p-pfeiltabelle', titel: 'Tabellen ergänzen' },
          { gen: 'zu-p-dreisatz', titel: 'Sachaufgaben mit dem Dreisatz' },
        ],
      },
      {
        id: 'grundeigenschaft',
        zeilen: [
          'Ich kenne die Grundeigenschaft einer antiproportionalen Zuordnung.',
          'Ich kann bei Zuordnungen in Pfeilschreibweise begründen, ob sie antiproportional sind.',
        ],
        uebungen: [{ gen: 'zu-a-kontext', titel: 'Antiproportional oder nicht? Begründe.' }],
      },
      {
        id: 'antiproportional-dreisatz',
        zeilen: ['Ich kann Werte bei antiproportionalen Zuordnungen mit Hilfe von Dreisatztabellen berechnen.'],
        uebungen: [
          { gen: 'zu-a-pfeiltabelle', titel: 'Tabellen ergänzen' },
          { gen: 'zu-a-sachaufgabe', titel: 'Sachaufgaben (rot: wenn sich mittendrin etwas ändert)' },
        ],
      },
      {
        id: 'produktgleichheit',
        zeilen: [
          'Ich kann Zuordnungen mit Hilfe der Produktgleichheit auf Antiproportionalität untersuchen.',
          'Ich kann bei antiproportionalen Zuordnungen die Gesamtgröße angeben.',
        ],
        uebungen: [
          { gen: 'zu-a-tabelle', titel: 'Tabellen mit der Produktgleichheit prüfen' },
          { gen: 'zu-a-gesamt', titel: 'Gesamtgröße, ihre Bedeutung und die Zuordnungsvorschrift' },
        ],
      },
      {
        id: 'unterscheiden',
        zeilen: ['Ich kann bei unbekannten Zuordnungen untersuchen, ob sie proportional, antiproportional oder keins von beidem sind.'],
        uebungen: [
          { gen: 'zu-m-kontext', titel: 'Proportional, antiproportional oder keins von beidem?' },
          { gen: 'zu-m-tabelle', titel: 'Tabellen untersuchen' },
          { gen: 'zu-m-sachaufgabe', titel: 'Vermischte Sachaufgaben' },
        ],
      },
      {
        id: 'graphen',
        zusatz: true,
        zeilen: ['Ich kann am Graphen erkennen, ob eine Zuordnung proportional (Ursprungsgerade) oder antiproportional (Hyperbel) ist, und Werte daraus bestimmen.'],
        uebungen: [{ gen: 'zu-graph', titel: 'Graphen untersuchen' }],
      },
    ],
  };
})(typeof window !== 'undefined' ? window : globalThis);
