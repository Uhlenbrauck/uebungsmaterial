/*
 * Inhaltsverzeichnis der Startseite. Neues Thema: Eintrag hier ergänzen.
 * status: 'neu' | 'verfuegbar' | 'geplant'
 */
(function (global) {
  'use strict';
  global.UM = global.UM || {};
  global.UM.katalog = [
    {
      fach: 'Mathematik',
      bereiche: [
        {
          titel: 'Klasse 5',
          themen: [
            {
              titel: 'Daten und Diagramme · Addieren und Subtrahieren',
              text: 'Urliste und Häufigkeitstabelle, Säulen- und Balkendiagramme, Histogramme, Kopfrechnen, Klammern, Texte als Rechnung, schriftliches Rechnen, Umkehraufgaben und Rechengesetze. Mit Checkliste und Abschlusstest.',
              pfad: 'mathematik/klasse-5/daten-addieren-subtrahieren/index.html',
              status: 'neu',
            },
          ],
        },
        {
          titel: 'Klasse 7',
          themen: [
            {
              titel: 'Rechnen mit rationalen Zahlen',
              text: 'Zahlenmengen, Zahlenstrahl, Betrag, die vier Grundrechenarten mit rationalen Zahlen und Rechengesetze. Mit Checkliste und Abschlusstest.',
              pfad: 'mathematik/klasse-7/rationale-zahlen/index.html',
              status: 'neu',
            },
            {
              titel: 'Proportionale und antiproportionale Zuordnungen',
              text: 'Übungen zum Unterricht: Pfeilschreibweise, Vielfachenregel und Quotientengleichheit, Dreisatz, Proportionalitätsfaktor und Zuordnungsvorschrift, Produktgleichheit und Gesamtgröße, Sachaufgaben und Graphen. Mit Abschlusstest.',
              pfad: 'mathematik/klasse-7/zuordnungen/index.html',
              status: 'neu',
            },
          ],
        },
        {
          titel: 'Klasse 10',
          themen: [
            {
              titel: 'Bedingte Wahrscheinlichkeit und quadratische Gleichungen',
              text: 'Vierfeldertafel und Baumdiagramm, bedingte Wahrscheinlichkeit, Zuverlässigkeit von Tests, stochastische Unabhängigkeit, Scheitelform, charakteristische Punkte, Anwendungen mit der CAS-App und Nullstellen ohne CAS. Mit Checkliste und Abschlusstest.',
              pfad: 'mathematik/klasse-10/wahrscheinlichkeit-quadratische-gleichungen/index.html',
              status: 'neu',
            },
          ],
        },
        {
          titel: 'Q2 (Grundkurs)',
          themen: [
            {
              titel: 'Binomialverteilung',
              text: 'Klausurvorbereitung: Bernoulli-Kette, Schreibweise P(X = k), Histogramme, Formel von Bernoulli, binomPdf und binomCdf, Gegenereignis, Sachaufgaben, Erwartungswert und Standardabweichung, Parameter bestimmen. Mit Checkliste und Abschlusstest.',
              pfad: 'mathematik/q2/binomialverteilung/index.html',
              status: 'neu',
            },
          ],
        },
      ],
    },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
