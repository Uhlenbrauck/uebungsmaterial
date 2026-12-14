/*
 * Lerntheken: Stationsblätter (A4, zum Bearbeiten in OneNote oder auf Papier), Hilfekarten (A5 quer)
 * und Lösungsseiten (online, per QR-Code vom Blatt erreichbar).
 *
 * Alles kommt aus einer Inhaltsdatei je Lerntheke (UM.lerntheke). Lösungen mit Dreisatz werden
 * aus denselben Zahlen erzeugt wie die Aufgabe (UM.lt.prozentDreisatz), damit sie zusammenpassen.
 *
 * Seiten:  blatt.html?station=3   Stationsblatt zum Drucken / als PDF
 *          loesung.html?station=3 Lösungsseite
 *          hilfe.html?nr=3        Hilfekarte
 *          index.html             Übersicht
 */
(function (global) {
  'use strict';
  const UM = (global.UM = global.UM || {});
  const lt = (UM.lt = UM.lt || {});

  // ---------------------------------------------------------------- Zahlen

  /** Zahl mit Dezimalkomma; ab 10 000 mit schmalem Leerzeichen gruppiert; höchstens `stellen` Nachkommastellen */
  lt.zahl = function (x, stellen) {
    if (stellen === undefined) stellen = 6;
    const r = Math.round(x * 10 ** stellen) / 10 ** stellen;
    let [ganz, rest] = Math.abs(r).toFixed(stellen).split('.');
    rest = (rest || '').replace(/0+$/, '');
    if (ganz.length > 4) ganz = ganz.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return (r < 0 ? '−' : '') + ganz + (rest ? ',' + rest : '');
  };

  /** true, wenn x höchstens `stellen` Nachkommastellen hat */
  lt.endlich = function (x, stellen) {
    const f = 10 ** (stellen || 3);
    return Math.abs(Math.round(x * f) - x * f) < 1e-6;
  };

  const ggT = (a, b) => (b ? ggT(b, a % b) : Math.abs(a));

  /** gekürzter Bruch aus ganzen Zahlen: [zähler, nenner] */
  lt.kuerze = function (z, n) {
    const g = ggT(z, n);
    return [z / g, n / g];
  };

  /** Bruch als TeX (gemischte Zahl, wenn > 1 und gemischt = true) */
  lt.bruchTex = function (z, n, gemischt) {
    [z, n] = lt.kuerze(z, n);
    if (n === 1) return String(z);
    if (gemischt && z > n) return `${Math.floor(z / n)}\\dfrac{${z % n}}{${n}}`;
    return `\\dfrac{${z}}{${n}}`;
  };

  /** Zahl als TeX für Tabellenzellen: endlich → Dezimalzahl, sonst Bruch zaehler/nenner */
  lt.wertTex = function (x, zaehler, nenner) {
    if (lt.endlich(x, 3)) return lt.zahl(x).replace(',', '{,}').replace(' ', '\\,');
    return `\\dfrac{${texZahl(zaehler)}}{${texZahl(nenner)}}`;
  };
  const texZahl = (x) => lt.zahl(x).replace(',', '{,}').replace(' ', '\\,');
  lt.texZahl = texZahl;

  // ---------------------------------------------------------------- Dreisatztabelle

  /**
   * Allgemeine Dreisatztabelle mit Rechenpfeilen auf beiden Seiten.
   * kopf: [links, rechts]; zeilen: [[links, rechts], …] (HTML oder $TeX$);
   * pfeile: [[links, rechts], …] je Übergang von Zeile i zu i+1; gesucht: Index der gesuchten Zelle [zeile, spalte]
   */
  lt.tabelle = function ({ kopf, zeilen, pfeile, gesucht }) {
    const n = zeilen.length;
    let h = `<div class="ds" style="grid-template-rows:auto repeat(${n}, 2.4em)">`;
    h += `<div class="ds-kopf ds-l">${kopf[0]}</div><div class="ds-kopf ds-r">${kopf[1]}</div>`;
    zeilen.forEach((z, i) => {
      [0, 1].forEach((s) => {
        const g = gesucht && gesucht[0] === i && gesucht[1] === s;
        h += `<div class="ds-zelle ${s ? 'ds-r' : 'ds-l'}${g ? ' ds-gesucht' : ''}" style="grid-row:${i + 2}"><span>${z[s]}</span></div>`;
      });
    });
    (pfeile || []).forEach((p, i) => {
      [0, 1].forEach((s) => {
        if (!p[s]) return;
        h += `<div class="ds-pfeil ${s ? 'rechts' : 'links'}" style="grid-row:${i + 2} / span 2">` +
          `<svg viewBox="0 0 30 40" preserveAspectRatio="none" aria-hidden="true"><path d="${s ? 'M2 10 C 30 12, 30 28, 4 30' : 'M28 10 C 0 12, 0 28, 26 30'}"/>` +
          `<path class="spitze" d="${s ? 'M9 25 L3 30 L10 33' : 'M21 25 L27 30 L20 33'}"/></svg>` +
          `<span>${p[s]}</span></div>`;
      });
    });
    return h + '</div>';
  };

  /**
   * Grundaufgabe der Prozentrechnung mit Dreisatz, wie auf den Hilfekarten 3–5:
   *   gesucht p: G | 100 → 1 | 100/G → W | p
   *   gesucht W: G | 100 → G/100 | 1 → W | p
   *   gesucht G: W | p → W/p | 1 → G | 100
   * Angaben: { gesucht: 'p'|'W'|'G', G, W, p, einheit, groesse (Spaltenkopf links), runden (Stellen) }
   * Ergebnis: { tabelle (HTML), wert (Zahl), text (z. B. „40 %“ / „18 Schüler“), gerundet (bool) }
   */
  lt.prozentDreisatz = function (a) {
    const e = a.einheit ? ' ' + a.einheit : '';
    const eTex = a.einheit ? `\\,\\text{${a.einheit}}` : '';
    const kopf = [a.groesse || 'Größe', 'Anteil in %'];
    const stellen = a.runden === undefined ? 2 : a.runden;
    const t = (x) => `$${texZahl(x)}${eTex}$`;
    const tp = (x) => `$${texZahl(x)}$`;
    let zeilen, pfeile, wert, gesucht;
    if (a.gesucht === 'p') {
      wert = (a.W / a.G) * 100;
      const w = runde(wert, stellen);
      zeilen = [[t(a.G), tp(100)], [t(1), `$${lt.wertTex(100 / a.G, 100, a.G)}$`], [t(a.W), `$\\boxed{${texZahl(w.x)}}$`]];
      pfeile = [[`$:${texZahl(a.G)}$`, `$:${texZahl(a.G)}$`], [`$\\cdot ${texZahl(a.W)}$`, `$\\cdot ${texZahl(a.W)}$`]];
      gesucht = [2, 1];
      return { tabelle: lt.tabelle({ kopf, zeilen, pfeile, gesucht }), wert, gerundet: w.gerundet, text: `${w.gerundet ? '≈ ' : ''}${lt.zahl(w.x)} %` };
    }
    if (a.gesucht === 'W') {
      wert = (a.G / 100) * a.p;
      const w = runde(wert, stellen);
      zeilen = [[t(a.G), tp(100)], [`$${lt.wertTex(a.G / 100, a.G, 100)}${eTex}$`, tp(1)], [`$\\boxed{${texZahl(w.x)}${eTex}}$`, tp(a.p)]];
      pfeile = [[`$:100$`, `$:100$`], [`$\\cdot ${texZahl(a.p)}$`, `$\\cdot ${texZahl(a.p)}$`]];
      gesucht = [2, 0];
      return { tabelle: lt.tabelle({ kopf, zeilen, pfeile, gesucht }), wert, gerundet: w.gerundet, text: `${w.gerundet ? '≈ ' : ''}${lt.zahl(w.x)}${e}` };
    }
    if (a.gesucht === 'G') {
      wert = (a.W / a.p) * 100;
      const w = runde(wert, stellen);
      zeilen = [[t(a.W), tp(a.p)], [`$${lt.wertTex(a.W / a.p, a.W, a.p)}${eTex}$`, tp(1)], [`$\\boxed{${texZahl(w.x)}${eTex}}$`, tp(100)]];
      pfeile = [[`$:${texZahl(a.p)}$`, `$:${texZahl(a.p)}$`], [`$\\cdot 100$`, `$\\cdot 100$`]];
      gesucht = [2, 0];
      return { tabelle: lt.tabelle({ kopf, zeilen, pfeile, gesucht }), wert, gerundet: w.gerundet, text: `${w.gerundet ? '≈ ' : ''}${lt.zahl(w.x)}${e}` };
    }
    throw new Error('prozentDreisatz: gesucht muss p, W oder G sein');
  };

  function runde(x, stellen) {
    const r = Math.round(x * 10 ** stellen) / 10 ** stellen;
    return { x: r, gerundet: Math.abs(r - x) > 1e-9 };
  }

  // ---------------------------------------------------------------- Aufgaben

  const buchstabe = (i) => String.fromCharCode(97 + i) + ')';

  /** Teilaufgaben im Raster (spalten) */
  function teileHtml(teile, spalten, feld) {
    let h = `<ol class="lt-teile" style="--spalten:${spalten || 1}">`;
    teile.forEach((t, i) => {
      const inhalt = typeof t === 'string' ? t : t[feld];
      h += `<li><span class="lt-bst">${t.bst !== undefined ? t.bst : buchstabe(i)}</span><span class="lt-teil">${inhalt == null ? '' : inhalt}</span></li>`;
    });
    return h + '</ol>';
  }

  /** Lösung einer Teilaufgabe: fester Text (l), Dreisatz (ds) oder beides */
  function teilLoesung(t) {
    let h = '';
    if (t.ds) {
      const r = lt.prozentDreisatz(t.ds);
      h += `<div class="lt-ds-loesung">${r.tabelle}<p class="lt-ergebnis">${t.l || r.text}</p></div>`;
    } else if (t.l != null) h += t.l;
    return h;
  }

  function aufgabeKopf(a, i, loesung) {
    return `<h3 class="lt-aufgabe-titel">${loesung ? 'Lösung ' : ''}Aufgabe ${i + 1} | ${a.titel}</h3>`;
  }

  // ---------------------------------------------------------------- Kopf und Fuß

  const STUFEN = { gruen: 'grün', gelb: 'gelb', rot: 'rot' };

  function kopf(links, rechts, klasse) {
    return `<header class="lt-kopf ${klasse}"><div class="lt-box lt-box-links">${links}</div><div class="lt-box lt-box-rechts">${rechts}</div></header>`;
  }

  function fuss(L, hilfenText) {
    return `<footer class="lt-fuss"><span>${L.titel} ${L.stand}</span><span class="lt-fuss-hilfe">${hilfenText || ''}</span><span>${L.autor}</span></footer>`;
  }

  /** Druckrahmen: Kopf wiederholt sich als Tabellenkopf auf jeder Seite, Fuß steht unten fest */
  function rahmen(kopfHtml, fussHtml, inhalt) {
    return `<table class="lt-rahmen"><thead><tr><td>${kopfHtml}</td></tr></thead>` +
      `<tbody><tr><td>${inhalt}</td></tr></tbody><tfoot><tr><td><div class="lt-fuss-platz"></div></td></tr></tfoot></table>${fussHtml}`;
  }

  const hilfenKurz = (s) => (s.hilfen || []).map((n) => 'H' + n).join(', ');

  function station(nr) {
    const s = UM.lerntheke.stationen.find((x) => x.nr === nr);
    if (!s) throw new Error('Station ' + nr + ' gibt es nicht');
    return s;
  }

  function loesungsUrl(s) {
    const L = UM.lerntheke;
    return (L.basisUrl || '') + 'loesung.html?station=' + s.nr;
  }

  function qrSvg(text, groesse) {
    if (typeof global.qrcode !== 'function') return '';
    const q = global.qrcode(0, 'M');
    q.addData(text);
    q.make();
    const n = q.getModuleCount();
    let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    return `<svg class="lt-qr" viewBox="-2 -2 ${n + 4} ${n + 4}" width="${groesse}" height="${groesse}" role="img" aria-label="QR-Code zur Lösung"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${d}"/></svg>`;
  }

  // ---------------------------------------------------------------- Stationsblatt (A4)

  lt.blatt = function (nr) {
    const L = UM.lerntheke;
    const s = station(nr);
    const url = loesungsUrl(s);
    let h = '<main class="lt-inhalt">';
    h += `<div class="lt-info"><div>` +
      (s.hinweis ? `<p class="lt-hinweis"><b>!</b> ${s.hinweis}</p>` : '') +
      `<p class="lt-hilfen">Passende Hilfekarten: ${(s.hilfen || []).map((n) => 'Hilfe ' + n).join(', ') || '–'}</p>` +
      `<p class="lt-link">Lösungen: <a href="${url}">${url.replace(/^https?:\/\//, '')}</a></p></div>` +
      `<div class="lt-qr-box">${qrSvg(url, 70)}</div></div>`;
    s.aufgaben.forEach((a, i) => {
      h += `<section class="lt-aufgabe">${aufgabeKopf(a, i)}`;
      if (a.auftrag) h += `<p class="lt-auftrag">${a.auftrag}</p>`;
      if (a.html) h += a.html;
      if (a.teile && a.teile.some((t) => t.a)) h += teileHtml(a.teile, a.spalten, 'a');
      h += `<div class="lt-platz" style="height:${a.platz === undefined ? 4 : a.platz}cm"></div></section>`;
    });
    return rahmen(kopf(`Station ${s.nr}`, s.titel, 'stufe-' + s.stufe), fuss(L, hilfenKurz(s)), h + '</main>');
  };

  // ---------------------------------------------------------------- Lösungsseite

  lt.loesung = function (nr) {
    const L = UM.lerntheke;
    const s = station(nr);
    let h = kopf(`Station ${s.nr}`, 'Lösung · ' + s.titel, 'stufe-' + s.stufe + ' lt-kopf-web');
    h += `<p class="lt-zurueck"><a href="index.html">← Alle Stationen</a> · ${L.titel} · Stufe ${STUFEN[s.stufe]}</p>`;
    s.aufgaben.forEach((a, i) => {
      h += `<section class="lt-aufgabe lt-web">${aufgabeKopf(a, i)}`;
      if (a.auftrag) h += `<p class="lt-auftrag">${a.auftrag}</p>`;
      if (a.html) h += a.html;
      if (a.teile && a.teile.some((t) => t.a)) h += teileHtml(a.teile, a.spalten, 'a');
      if (a.tipp) h += `<details class="lt-tipp"><summary>Denkanstoß</summary><div>${a.tipp}</div></details>`;
      h += `<details class="lt-loesung"><summary>Lösung anzeigen</summary><div>`;
      if (a.loesungHtml) h += a.loesungHtml;
      if (a.teile) {
        const mitDs = a.teile.some((t) => t.ds);
        h += `<ol class="lt-teile${mitDs ? ' lt-teile-ds' : ''}" style="--spalten:${mitDs ? (a.loesungSpalten || 2) : (a.spalten || 1)}">`;
        a.teile.forEach((t, k) => {
          h += `<li><span class="lt-bst">${t.bst !== undefined ? t.bst : buchstabe(k)}</span><span class="lt-teil">${teilLoesung(t)}</span></li>`;
        });
        h += '</ol>';
      }
      h += '</div></details></section>';
    });
    h += `<p class="lt-fuss-web">${L.titel} · ${L.autor} · Stand ${L.stand}</p>`;
    return h;
  };

  // ---------------------------------------------------------------- Hilfekarte (A5 quer)

  const BIRNE =
    '<svg class="lt-birne" viewBox="0 0 64 80" aria-hidden="true">' +
    '<g stroke="#f2b600" stroke-width="3" stroke-linecap="round"><path d="M32 2v7M8 12l5 5M56 12l-5 5M1 34h7M63 34h-7"/></g>' +
    '<path d="M32 13c-12 0-20 9-20 20 0 8 5 13 8 17 2 3 3 6 3 9h18c0-3 1-6 3-9 3-4 8-9 8-17 0-11-8-20-20-20z" fill="#ffe45c" stroke="#c99400" stroke-width="2"/>' +
    '<path d="M26 47c0-6-4-8-4-13M38 47c0-6 4-8 4-13M26 42h12" fill="none" stroke="#c99400" stroke-width="1.6"/>' +
    '<rect x="23" y="60" width="18" height="12" rx="3" fill="#9aa3ad"/><path d="M23 64h18M23 68h18" stroke="#6b737c" stroke-width="1.5"/>' +
    '<path d="M28 72h8l-2 5h-4z" fill="#6b737c"/></svg>';

  lt.hilfe = function (nr) {
    const L = UM.lerntheke;
    const k = L.hilfen.find((x) => x.nr === nr);
    if (!k) throw new Error('Hilfe ' + nr + ' gibt es nicht');
    const k0 = kopf(`Hilfe ${k.nr}`, k.titel, 'lt-kopf-hilfe').replace('</header>', BIRNE + '</header>');
    return rahmen(k0, fuss(L, ''), `<main class="lt-inhalt lt-hilfe-inhalt"><div class="lt-spalten">${k.html}</div></main>`);
  };

  // ---------------------------------------------------------------- Übersicht

  lt.uebersicht = function () {
    const L = UM.lerntheke;
    let h = `<h1>${L.titel}</h1><p class="untertitel">${L.untertitel || ''}</p>`;
    h += '<h2>Lösungen</h2><div class="lt-kacheln">';
    L.stationen.forEach((s) => {
      h += `<a class="lt-kachel stufe-${s.stufe}" href="loesung.html?station=${s.nr}"><b>Station ${s.nr}</b><span>${s.titel}</span></a>`;
    });
    h += '</div>';
    h += '<h2>Zum Drucken</h2><p>Stationsblätter (A4) und Hilfekarten (A5 quer). Drucken oder als PDF speichern über das Druckmenü des Browsers.</p><ul class="lt-druck">';
    L.stationen.forEach((s) => { h += `<li><a href="blatt.html?station=${s.nr}">Station ${s.nr}: ${s.titel}</a></li>`; });
    L.hilfen.forEach((k) => { h += `<li><a href="hilfe.html?nr=${k.nr}">Hilfe ${k.nr}: ${k.titel}</a></li>`; });
    return h + '</ul>';
  };

  // ---------------------------------------------------------------- Start

  lt.zeige = function (art) {
    const p = new URLSearchParams(global.location.search);
    const ziel = global.document.getElementById('inhalt');
    let html;
    try {
      if (art === 'blatt') html = lt.blatt(Number(p.get('station')));
      else if (art === 'loesung') html = lt.loesung(Number(p.get('station')));
      else if (art === 'hilfe') html = lt.hilfe(Number(p.get('nr')));
      else html = lt.uebersicht();
    } catch (e) {
      html = `<p class="lt-fehler">${e.message}. <a href="index.html">Zur Übersicht</a></p>`;
    }
    ziel.innerHTML = html;
    if (art !== 'uebersicht' && art !== 'loesung') global.document.body.classList.add('lt-druck-' + art);
    const titel = ziel.querySelector('.lt-box-links');
    if (titel) global.document.title = titel.textContent + ' · ' + (ziel.querySelector('.lt-box-rechts') || {}).textContent + ' – ' + UM.lerntheke.titel;
    if (global.renderMathInElement) {
      global.renderMathInElement(ziel, { delimiters: [{ left: '$', right: '$', display: false }], throwOnError: false });
    }
    global.document.body.dataset.fertig = '1';
  };
})(typeof window !== 'undefined' ? window : globalThis);
