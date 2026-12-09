// Gemeinsame Anzeige-Bausteine für Turnierleitung und Zuschauer (HTML als Text).
import * as T from './turnier.js';

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const teamName = (t, id) => esc(t.teams.find(x => x.id === id)?.name ?? '?');

/** Teamnamen eines Spiels; im K.-o. "1. Gruppe A" o. Ä., solange noch offen. */
export function teamsHtml(t, s) {
  return T.teamsVon(t, s).map((id, i) => (id ? teamName(t, id) : `<span class="offen">${T.quellenText(s.von[i])}</span>`));
}

export function ergebnisText(s) {
  if (!T.gespielt(s)) return '';
  return `${s.becherA} : ${s.becherB}${s.sieger ? ' <small>(SD)</small>' : ''}`;
}

export const uhr = (t, s) => `<span class="uhr" data-ende="${s.start + t.spielzeitMin * 60000}"></span>`;

// shortcut: Restzeit wird mit der Uhr des jeweiligen Handys gerechnet; bei falsch gestellter Uhr weicht sie ab.
export function uhrenAktualisieren() {
  for (const el of document.querySelectorAll('.uhr')) {
    const rest = Math.ceil((Number(el.dataset.ende) - Date.now()) / 1000);
    el.textContent = rest > 0 ? `${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}` : 'Zeit um';
    el.classList.toggle('abgelaufen', rest <= 0);
  }
}

export function laufendeHtml(t) {
  const l = T.laufend(t).sort((a, b) => a.tisch - b.tisch);
  if (!l.length) return '<p class="leer">Gerade läuft kein Spiel.</p>';
  return `<div class="karten">${l.map(s => {
    const [a, b] = teamsHtml(t, s);
    return `<div class="karte live"><div class="karte-kopf"><span>Tisch ${s.tisch} · ${esc(s.runde)}</span>${uhr(t, s)}</div>
      <div class="paarung"><b>${a}</b><span class="vs">vs</span><b>${b}</b></div></div>`;
  }).join('')}</div>`;
}

export function tabellenHtml(t, klickbar = false) {
  return `<div class="gruppen">${t.gruppen.map(g => `
    <div class="gruppe"><h3>Gruppe ${g.name}</h3>
    <table class="tabelle"><thead><tr><th>#</th><th class="links">Team</th><th>Sp</th><th>S-U-N</th><th>Becher</th><th>+/-</th><th>Pkt</th></tr></thead><tbody>
    ${T.tabelle(t, g.name).map((r, i) => `<tr class="${i < 2 ? 'weiter' : ''}">
      <td>${i + 1}</td>
      <td class="links">${klickbar ? `<button class="team-link" data-team="${r.id}">${teamName(t, r.id)}</button>` : teamName(t, r.id)}</td>
      <td>${r.spiele}</td><td>${r.s}-${r.u}-${r.n}</td><td>${r.becher}:${r.gegen}</td>
      <td>${r.diff > 0 ? '+' : ''}${r.diff}</td><td class="punkte">${r.punkte}</td></tr>`).join('')}
    </tbody></table></div>`).join('')}</div>
    <p class="hinweis">Die ersten zwei jeder Gruppe kommen weiter. Sieg 2, Unentschieden 1, Niederlage 0 Punkte.</p>`;
}

export function koHtml(t) {
  const ko = t.spiele.filter(s => s.ko);
  const stufen = [...new Set(ko.map(s => s.stufe))];
  return `<div class="ko">${stufen.map(st => `
    <div class="ko-runde"><h3>${ko.find(s => s.stufe === st).runde}</h3>
    ${ko.filter(s => s.stufe === st).map(s => {
      const teams = teamsHtml(t, s), sieger = T.siegerVon(t, s), ids = T.teamsVon(t, s);
      const tore = [s.becherA, s.becherB];
      return `<div class="ko-spiel ${s.start != null && !T.gespielt(s) ? 'live' : ''}">
        ${[0, 1].map(i => `<div class="ko-team ${sieger && sieger === ids[i] ? 'sieger' : ''}"><span>${teams[i]}</span><span>${tore[i] ?? ''}</span></div>`).join('')}
        ${s.sieger ? '<div class="ko-sd">Sudden Death</div>' : ''}</div>`;
    }).join('')}</div>`).join('')}</div>`;
}

export function championHtml(t) {
  const c = T.champion(t);
  return c ? `<div class="champion">🏆 <span>Turniersieger</span><b>${teamName(t, c)}</b></div>` : '';
}
