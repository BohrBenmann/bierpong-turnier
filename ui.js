// Gemeinsame Anzeige-Bausteine für Turnierleitung und Zuschauer (HTML als Text).
import * as T from './turnier.js';
import { VERSION } from './version.js';

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const teamName = (t, id) => `<span class="tn" data-tn="${esc(id)}">${esc(t.teams.find(x => x.id === id)?.name ?? '?')}</span>`;

// Markierfarben für Teams (Zuschauer tippen ein Team an): helle Schriftfarben auf dunklem Grund, Bernstein bleibt frei für "läuft".
export const FARBEN = ['#ff6b6b', '#5cb3ff', '#5fd99a', '#b99cff', '#ff7fc8', '#c6e36b', '#45d4d4', '#ffa36b'];
export const farbenCss = markiert => Object.entries(markiert)
  .map(([id, i]) => `.tn[data-tn="${CSS.escape(id)}"] { color: ${FARBEN[i]}; }`).join('\n');

/** Turniername; bei einer Alliteration (mind. 3 Wörter mit gleichem Anfangsbuchstaben) werden diese Initialen hervorgehoben. */
export function nameHtml(name) {
  const woerter = String(name).trim().split(/\s+/);
  const b = woerter[0]?.[0]?.toLowerCase();
  const alliteration = woerter.filter(w => w[0]?.toLowerCase() === b).length >= 3;
  return woerter.map(w => (alliteration && w[0].toLowerCase() === b ? `<b>${esc(w[0])}</b>${esc(w.slice(1))}` : esc(w))).join(' ');
}

/** Regeltext der Turnierleitung als HTML: "# " Überschrift, "- " Aufzählung, sonst Absatz. */
export function regelnHtml(text) {
  let html = '', liste = false;
  for (const zeile of String(text).split('\n').map(z => z.trim())) {
    const punkt = zeile.startsWith('- ');
    if (liste && !punkt) { html += '</ul>'; liste = false; }
    if (!zeile) continue;
    if (punkt) { if (!liste) { html += '<ul>'; liste = true; } html += `<li>${esc(zeile.slice(2))}</li>`; }
    else if (zeile.startsWith('#')) html += `<h3>${esc(zeile.replace(/^#+\s*/, ''))}</h3>`;
    else html += `<p>${esc(zeile)}</p>`;
  }
  return html + (liste ? '</ul>' : '');
}

/** "ca. 21:40" (auf 5 min gerundet) oder "gleich". */
export function uhrzeitText(ms, jetzt = Date.now()) {
  if (ms - jetzt < 3 * 60000) return 'gleich';
  const gerundet = new Date(Math.round(ms / 300000) * 300000);
  return `ca. ${gerundet.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}`;
}

/** Wo steht das Turnier gerade? */
export function standText(t) {
  if (!T.gestartet(t)) return `${t.losen ? `${(t.spieler ?? []).length} Spieler` : `${t.teams.length} Teams`} · Auslosung steht noch aus`;
  if (T.champion(t)) return `Turnier beendet · ${t.spiele.length} Spiele`;
  const gespielt = t.spiele.filter(T.gespielt).length;
  const phase = t.spiele.some(s => !s.ko && !T.gespielt(s)) ? 'Gruppenphase' : (T.laufend(t)[0] ?? T.offen(t)[0])?.runde;
  return `${phase} · ${gespielt} von ${t.spiele.length} Spielen gespielt`;
}

/** Teamnamen eines Spiels; im K.-o. "1. Gruppe A" o. Ä., solange noch offen. */
export function teamsHtml(t, s) {
  return T.teamsVon(t, s).map((id, i) => (id ? teamName(t, id) : `<span class="offen">${T.quellenText(s.von[i])}</span>`));
}

export function ergebnisText(s) {
  if (!T.gespielt(s)) return '';
  return `${s.becherA} : ${s.becherB}${s.sieger ? ' <small>SD</small>' : ''}`;
}

export const uhr = (t, s) => `<span class="uhr" data-ende="${s.start + t.spielzeitMin * 60000}"></span>`;

/** Bierglas: Füllstand = Restzeit. Ohne Spiel (voll) ein volles Glas. */
export function glasHtml(t, s) {
  const daten = s ? ` data-ende="${s.start + t.spielzeitMin * 60000}" data-dauer="${t.spielzeitMin * 60000}"` : '';
  return `<div class="glas${s ? '' : ' voll'}"${daten} aria-hidden="true">
    <div class="bier"><i></i><i></i><i></i><i></i><i></i></div><span class="eich">0,3 l</span></div>`;
}

// GitHub Pages lässt Browser Dateien 10 min zwischenspeichern. Neuere version.js auf dem Server → Hinweis zum Neuladen.
const DATEIEN = ['./', 'index.html', 'admin.html', 'admin.js', 'ui.js', 'turnier.js', 'store.js', 'config.js', 'version.js', 'style.css', 'sw.js', 'vendor/qrcode.mjs'];
export function versionPruefen() {
  const pruefen = async () => {
    const text = await fetch('version.js', { cache: 'no-store' }).then(r => r.text()).catch(() => '');
    const neu = text.match(/VERSION = '([^']+)'/)?.[1];
    if (!neu || neu === VERSION || document.getElementById('neue-version')) return;
    document.body.insertAdjacentHTML('afterbegin', `<div class="haengt" id="neue-version" role="status">Es gibt eine neue Version der App.
      <button class="knopf leise" id="neu-laden">Neu laden</button></div>`);
    document.getElementById('neu-laden').onclick = async () => {
      await Promise.all(DATEIEN.map(f => fetch(f, { cache: 'reload' }).catch(() => {}))); // Zwischenspeicher auffrischen
      location.reload();
    };
  };
  pruefen();
  setInterval(pruefen, 60000);
}

// Bildschirm wach halten (Screen Wake Lock); der Browser gibt die Sperre beim Wegschalten frei, also beim Zurückkommen neu holen.
let sperre = null, wach = false;
export async function wachHalten(an) {
  wach = an;
  if (!('wakeLock' in navigator)) return false;
  if (!wachHalten.lauscht) {
    wachHalten.lauscht = true;
    document.addEventListener('visibilitychange', () => wach && document.visibilityState === 'visible' && wachHalten(true));
  }
  if (!an) { await sperre?.release().catch(() => {}); sperre = null; return true; }
  try { sperre = await navigator.wakeLock.request('screen'); return true; } catch { return false; }
}

// shortcut: Restzeit wird mit der Uhr des jeweiligen Geräts gerechnet; bei falsch gestellter Uhr weicht sie ab.
export function uhrenAktualisieren() {
  const jetzt = Date.now();
  for (const el of document.querySelectorAll('.uhr')) {
    const rest = Math.ceil((Number(el.dataset.ende) - jetzt) / 1000);
    el.textContent = rest > 0 ? `${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}` : 'Zeit um – austrinken!';
    el.classList.toggle('abgelaufen', rest <= 0);
  }
  for (const g of document.querySelectorAll('.glas[data-ende]')) {
    const f = Math.min(1, Math.max(0, (Number(g.dataset.ende) - jetzt) / Number(g.dataset.dauer)));
    g.style.setProperty('--f', f.toFixed(4));
    g.classList.toggle('leer', f === 0);
  }
}

export function laufendeHtml(t) {
  const l = T.laufend(t).sort((a, b) => a.tisch - b.tisch);
  if (!l.length) return '<p class="leer">Gerade läuft kein Spiel – Zeit, nachzuschenken.</p>';
  return `<div class="live-liste">${l.map(s => {
    const [a, b] = teamsHtml(t, s);
    return `<article class="live-karte">
      <div class="live-info">
        <p class="live-ort">Tisch ${s.tisch} · ${esc(s.runde)}</p>
        ${uhr(t, s)}
        <p class="live-teams"><b>${a}</b><span class="vs">gegen</span><b>${b}</b></p>
      </div>${glasHtml(t, s)}</article>`;
  }).join('')}</div>`;
}

export function tabellenHtml(t, klickbar = false) {
  return `<div class="gruppen">${t.gruppen.map(g => `
    <div class="gruppe"><h3>Gruppe ${g.name}</h3>
    <table class="tabelle"><thead><tr><th>#</th><th class="links">Team</th><th>Sp</th><th>S-U-N</th><th>Becher</th><th>+/-</th><th>Pkt</th></tr></thead><tbody>
    ${T.tabelle(t, g.name).map((r, i) => `<tr class="${i < 2 ? 'weiter' : ''}">
      <td>${i + 1}</td>
      <td class="links">${klickbar ? `<button class="team-link" aria-label="${esc(t.teams.find(x => x.id === r.id)?.name)} farbig markieren">${teamName(t, r.id)}</button>` : teamName(t, r.id)}</td>
      <td>${r.spiele}</td><td>${r.s}-${r.u}-${r.n}</td><td>${r.becher}:${r.gegen}</td>
      <td>${r.diff > 0 ? '+' : ''}${r.diff}</td><td class="punkte">${r.punkte}</td></tr>`).join('')}
    </tbody></table></div>`).join('')}</div>
    <p class="hinweis">Die ersten zwei jeder Gruppe kommen weiter. Sieg 2, Unentschieden 1, Niederlage 0 Punkte.</p>`;
}

/** Spiele eines Baum-Asts nach Runden, äußerste Runde zuerst (z. B. [[VF1, VF2], [HF1]]). */
function ebenen(t, id) {
  const s = T.spielById(t, id);
  const kinder = s.von.filter(q => q.startsWith('S:')).map(q => ebenen(t, q.slice(2)));
  return kinder.length ? [...kinder[0].map((e, i) => [...e, ...kinder[1][i]]), [s]] : [[s]];
}

function koSpielHtml(t, s) {
  const teams = teamsHtml(t, s), sieger = T.siegerVon(t, s), ids = T.teamsVon(t, s), tore = [s.becherA, s.becherB];
  const titel = s.stufe === 3 ? s.runde : `${s.runde} ${s.id.replace(/\D/g, '')}`;
  return `<div class="ko-spiel ${s.start != null && !T.gespielt(s) ? 'live' : ''}"><p class="ko-titel">${titel}</p>
    ${[0, 1].map(i => `<div class="ko-team ${sieger && sieger === ids[i] ? 'sieger' : ''}"><span>${teams[i]}</span><span class="zahl">${tore[i] ?? ''}</span></div>`).join('')}
    ${s.sieger ? '<div class="ko-sd">nach Sudden Death</div>' : ''}</div>`;
}

/** Gespiegelter Baum: links und rechts laufen die Teams von außen auf das Finale in der Mitte zu. */
export function koHtml(t) {
  const f = T.spielById(t, 'F'), p3 = T.spielById(t, 'P3');
  const aeste = f.von.filter(q => q.startsWith('S:')).map(q => ebenen(t, q.slice(2)));
  const seite = (ast, seite) => `<div class="baum-seite ${seite}">${ast.map(runde => `<div class="baum-runde">${runde.length > 1
    ? runde.filter((_, i) => i % 2 === 0).map((s, i) => `<div class="paar"><div class="slot">${koSpielHtml(t, s)}</div><div class="slot">${koSpielHtml(t, runde[2 * i + 1])}</div></div>`).join('')
    : `<div class="slot">${koSpielHtml(t, runde[0])}</div>`}</div>`).join('')}</div>`;
  return `<div class="baum${aeste.length ? '' : ' solo'}">${aeste.length ? seite(aeste[0], 'links') : ''}
    <div class="baum-mitte"><div class="slot"><div class="pokal">${glasHtml(t, null)}</div>${koSpielHtml(t, f)}</div></div>
    ${aeste.length ? seite(aeste[1], 'rechts') : ''}</div>
    ${p3 ? `<div class="platz3">${koSpielHtml(t, p3)}</div>` : ''}`;
}

const AUSZEICHNUNG_WERT = {
  'Meiste Becher': w => `${w} Becher`,
  'Beste Abwehr': w => `Ø ${w.toFixed(1).replace('.', ',')} kassiert`,
  'Zu-null-Könige': w => `${w}× zu null`,
  'Sudden-Death-Held': w => `${w}× im Sudden Death`,
};

export function championHtml(t) {
  const c = T.champion(t);
  if (!c) return '';
  const [, zweiter, dritter] = T.podest(t);
  const zeile = (links, mitte, rechts = '') => `<div class="zeile"><span class="runde">${links}</span><span class="teams">${mitte}</span>${rechts}</div>`;
  return `<section class="champion">${glasHtml(t, null)}
    <div><h2>Prost auf ${teamName(t, c)}!</h2><p>Turniersieger</p></div></section>
    <h2>Podest und Auszeichnungen</h2><div class="liste">
      ${zeile('2. Platz', teamName(t, zweiter))}${dritter ? zeile('3. Platz', teamName(t, dritter)) : ''}
      ${T.auszeichnungen(t).map(a => zeile(a.titel, a.teams.map(id => teamName(t, id)).join(', '), `<span class="ergebnis">${AUSZEICHNUNG_WERT[a.titel](a.wert)}</span>`)).join('')}
    </div>`;
}
