#!/usr/bin/env node
/*
 * PDFs einer Lerntheke erzeugen: je Station ein Stationsblatt (A4) und je Hilfekarte eine Karte (A5 quer).
 * Braucht Playwright mit Chromium (nicht Teil des Repos, nur zum Erzeugen der PDFs).
 *
 *   node werkzeuge/lerntheke-pdf.js mathematik/klasse-7/lerntheke-prozentrechnung ausgabe-ordner
 */
'use strict';
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

async function main() {
  const [ordner, ziel] = process.argv.slice(2);
  if (!ordner || !ziel) {
    console.error('Aufruf: node werkzeuge/lerntheke-pdf.js <lerntheke-ordner> <ausgabe-ordner>');
    process.exit(1);
  }
  fs.mkdirSync(ziel, { recursive: true });
  const browser = await chromium.launch();
  const seite = await browser.newPage();
  const basis = pathToFileURL(path.resolve(ordner)).href + '/';
  await seite.goto(basis + 'index.html');
  const L = await seite.evaluate(() => ({
    titel: UM.lerntheke.titel,
    stationen: UM.lerntheke.stationen.map((s) => ({ nr: s.nr, stufe: s.stufe, titel: s.titel })),
    hilfen: UM.lerntheke.hilfen.map((h) => ({ nr: h.nr, titel: h.titel })),
  }));
  // Dateinamen ohne Umlaute und Sonderzeichen, damit sie in Zip-Dateien unter Windows richtig ankommen
  const datei = (s) => s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue').replace(/ß/g, 'ss')
    .replace(/[–—]/g, '-').replace(/[\\/:*?"<>|]/g, '-').replace(/-\.pdf$/, '.pdf');
  const auftraege = [
    { url: 'laufzettel.html', name: `${L.titel} - Laufzettel.pdf` },
    ...L.stationen.map((s) => ({ url: `blatt.html?station=${s.nr}`, name: `${L.titel} - Station ${String(s.nr).padStart(2, '0')} ${s.stufe === 'gruen' ? 'grün' : s.stufe} - ${s.titel}.pdf` })),
    ...L.hilfen.map((h) => ({ url: `hilfe.html?nr=${h.nr}`, name: `${L.titel} - Hilfe ${String(h.nr).padStart(2, '0')} - ${h.titel}.pdf` })),
  ];
  for (const a of auftraege) {
    await seite.goto(basis + a.url);
    await seite.waitForSelector('body[data-fertig]');
    await seite.evaluate(() => document.fonts.ready);
    const pfad = path.join(ziel, datei(a.name));
    await seite.pdf({ path: pfad, preferCSSPageSize: true, printBackground: true });
    console.log('PDF:', pfad);
  }
  await browser.close();
}

main().catch((e) => { console.error(e); process.exit(1); });
