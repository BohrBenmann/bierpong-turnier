// Turnierleitung: das einzige Gerät, das schreibt.
import * as T from './turnier.js';
import * as UI from './ui.js';
import { laden, speichern, pinPruefen, testmodus } from './store.js';
import qrcode from './vendor/qrcode.mjs';

const app = document.getElementById('app');
const PIN_SCHLUESSEL = 'bierpong-pin';
let t = null;
let pin = localStorage.getItem(PIN_SCHLUESSEL);
let bearbeite = null; // id des Ergebnisses, das gerade korrigiert wird

function meldung(text, gut = false) {
  const el = document.createElement('div');
  el.className = gut ? 'meldung gut' : 'meldung';
  el.textContent = text;
  document.body.append(el);
  setTimeout(() => el.remove(), 4000);
}

// Rückgängig: Stände vor den letzten Aktionen (auch über Neuladen hinweg).
const VERLAUF = 'bierpong-verlauf';
let verlauf = JSON.parse(localStorage.getItem(VERLAUF) || '[]');

async function aktion(fn, was = 'letzte Änderung') {
  const vorher = JSON.stringify(t);
  try {
    fn();
  } catch (e) {
    return meldung(e.message); // Eingabefehler: nichts wurde geändert, Eingaben bleiben stehen
  }
  verlauf = [...verlauf, { was, stand: vorher }].slice(-15);
  localStorage.setItem(VERLAUF, JSON.stringify(verlauf));
  neuerStand();
  zeichnen();
  await sichern();
}

async function rueckgaengig() {
  const letzte = verlauf.at(-1);
  if (!letzte || !confirm(`„${letzte.was}“ rückgängig machen?`)) return;
  verlauf = verlauf.slice(0, -1);
  localStorage.setItem(VERLAUF, JSON.stringify(verlauf));
  t = JSON.parse(letzte.stand);
  neuerStand();
  zeichnen();
  await sichern();
}

// Jeder gespeicherte Stand bekommt eine Kennung. Steht auf dem Server eine fremde, hat ein anderes Gerät gespeichert.
let eigene = new Set();
function neuerStand() {
  t.stand = crypto.randomUUID().slice(0, 8);
  eigene.add(t.stand);
}
const fremd = server => server && !eigene.has(server.stand);

// Ohne Verbindung bleibt der Stand im Gerät (auch über Neuladen hinweg) und wird alle 5 s erneut gesendet.
const UNGESPEICHERT = 'bierpong-ungespeichert';
let version = 0, wiederholen = null;

async function sichern() {
  clearTimeout(wiederholen);
  const v = ++version;
  localStorage.setItem(UNGESPEICHERT, JSON.stringify({ t, eigene: [...eigene] }));
  try {
    const server = await laden();
    if (v !== version) return;
    if (fremd(server)) return uebernehmen(server, 'Auf einem anderen Gerät wurde gerade etwas geändert. Ich habe diesen Stand geladen, bitte deine letzte Eingabe prüfen.');
    await speichern(pin, t);
    if (v === version) { localStorage.removeItem(UNGESPEICHERT); haengt(false); }
  } catch (e) {
    if (v !== version) return;
    if (/PIN/.test(e.message)) { haengt(false); meldung(e.message); return login(); }
    haengt(true);
    wiederholen = setTimeout(sichern, 5000);
  }
}

function uebernehmen(server, text) {
  localStorage.removeItem(UNGESPEICHERT);
  verlauf = []; // ältere Stände kennen die Änderung des anderen Geräts nicht, Rückgängig würde sie überschreiben
  localStorage.setItem(VERLAUF, '[]');
  haengt(false);
  t = server;
  eigene.add(server.stand);
  zeichnen();
  meldung(text, true);
}

// Ist die Turnierleitung auf einem zweiten Gerät offen, holt dieses alle 10 s dessen Änderungen (nicht während einer Eingabe).
async function abgleichen() {
  if (localStorage.getItem(UNGESPEICHERT) || app.contains(document.activeElement) && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
  const server = await laden().catch(() => null);
  if (fremd(server)) uebernehmen(server, 'Neuer Stand von einem anderen Gerät geladen.');
}

function haengt(ja) {
  let el = document.getElementById('haengt');
  if (!ja) return el?.remove();
  if (el) return;
  document.body.insertAdjacentHTML('afterbegin', '<div class="haengt" id="haengt" role="status">Nicht gespeichert – keine Verbindung. Ich versuche es weiter, deine Eingaben bleiben erhalten.</div>');
}

// ---------- Start / Login ----------

if (testmodus) document.body.insertAdjacentHTML('afterbegin',
  '<div class="testmodus">Testmodus – Daten liegen nur in diesem Browser. Für den echten Einsatz config.js ausfüllen.</div>');

async function start() {
  const offen = JSON.parse(localStorage.getItem(UNGESPEICHERT) || 'null');
  if (pin && offen) { // noch nicht gesendeter Stand hat Vorrang vor dem Server
    t = offen.t ?? offen;
    eigene = new Set(offen.eigene ?? [t.stand]);
    sichern();
  } else {
    if (!pin || !(await pinPruefen(pin).catch(() => false))) return login();
    try {
      t = (await laden()) ?? T.neuesTurnier();
      eigene = new Set([t.stand]);
    } catch (e) {
      app.innerHTML = `<p class="leer">Verbindung fehlgeschlagen: ${UI.esc(e.message)}. Seite neu laden.</p>`;
      return;
    }
  }
  zeichnen();
  UI.wachHalten(true);
  setInterval(UI.uhrenAktualisieren, 1000);
  setInterval(abgleichen, 10000);
  UI.versionPruefen();
}

function login() {
  app.innerHTML = `<h2>Turnierleitung</h2>
    <form id="login" class="formular">
      <input type="password" class="feld" id="pin" placeholder="Admin-PIN" autocomplete="current-password" required>
      <button class="knopf">Anmelden</button>
    </form>`;
  document.getElementById('login').onsubmit = async e => {
    e.preventDefault();
    const versuch = document.getElementById('pin').value;
    try {
      if (!(await pinPruefen(versuch))) return meldung('Falsche PIN.');
    } catch (err) {
      return meldung(`Verbindung fehlgeschlagen: ${err.message}`);
    }
    pin = versuch;
    localStorage.setItem(PIN_SCHLUESSEL, pin);
    start();
  };
}

// ---------- Anzeige ----------

function zeichnen() {
  document.getElementById('titel').innerHTML = UI.nameHtml(t.name);
  document.getElementById('stand').textContent = `Turnierleitung · ${UI.standText(t)}`;
  const letzte = verlauf.at(-1);
  app.innerHTML = (letzte ? `<div class="rueck"><button class="knopf leise" data-aktion="rueckgaengig">Rückgängig: ${UI.esc(letzte.was)}</button></div>` : '')
    + (T.gestartet(t) ? turnierHtml() : vorbereitungHtml());
  UI.uhrenAktualisieren();
}

function einstellungenHtml() {
  return `<div class="formular">
    <label>Turniername <input class="feld" id="name" value="${UI.esc(t.name)}" maxlength="40"></label>
    <label>Tische <select class="feld" id="tische">${[1, 2, 3].map(n => `<option ${n === t.tische ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <label>Spielzeit (min) <input class="feld" id="zeit" type="number" min="5" max="60" value="${t.spielzeitMin}" style="width:70px"></label>
  </div>`;
}

function vorschau(n) {
  if (n < 3) return 'Mindestens 3 Teams eintragen.';
  if (n > 16) return 'Maximal 16 Teams.';
  const g = T.gruppenAnzahl(n);
  const groessen = Array.from({ length: g }, (_, i) => Math.floor(n / g) + (i < n % g ? 1 : 0));
  const spiele = groessen.reduce((s, k) => s + (k * (k - 1)) / 2, 0) + { 1: 1, 2: 4, 4: 8 }[g];
  const minuten = Math.round((spiele * 12) / t.tische); // ~10 min Spiel + 2 min Wechsel
  return `${n} Teams → ${g === 1 ? '1 Gruppe' : `${g} Gruppen (${groessen.join(' + ')} Teams)`}, ${spiele} Spiele,
    ca. ${Math.floor(minuten / 60)} h ${minuten % 60} min bei ${t.tische} Tisch${t.tische > 1 ? 'en' : ''}.`;
}

/** Link und QR-Code zur Zuschauerseite (dunkel auf hell, sonst scannen manche Kameras schlecht). */
function regelnHtml() {
  return `<h2>Regeln</h2>
    <textarea class="feld regeln-feld" id="regeln" rows="13" maxlength="4000" aria-label="Regeln">${UI.esc(t.regeln ?? T.standardRegeln(t))}</textarea>
    <p class="hinweis">Zeilen mit # werden Überschriften, Zeilen mit - Aufzählungen. Gespeichert wird beim Verlassen des Felds.
      Alle sehen die Regeln über den Knopf „Regeln“ oben auf ihrer Seite.</p>`;
}

function linkHtml() {
  const url = new URL('./', location.href).href;
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  const n = qr.getModuleCount();
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c + 4} ${r + 4}h1v1h-1z`;
  return `<h2>Für alle Mitspielenden</h2><div class="teilen">
    <svg class="qr" viewBox="0 0 ${n + 8} ${n + 8}" role="img" aria-label="QR-Code zur Zuschauerseite" shape-rendering="crispEdges">
      <rect width="100%" height="100%" fill="#f6efe1"/><path d="${d}" fill="#1b1410"/></svg>
    <div><p class="hinweis">Abfotografieren lassen oder Handy herumzeigen.<br><a href="./">${UI.esc(url)}</a></p>
    <button class="knopf leise" data-aktion="qr-drucken">QR-Code drucken</button></div></div>`;
}

function profiHinweis(teams) {
  const p = (t.profis ?? []).length;
  if (!p) return 'Tipp: Die besten Spieler mit dem Stern als Profi markieren, dann landen sie in verschiedenen Teams. Gäste sehen das nicht.';
  return p > teams ? `${p} Profis, aber nur ${teams} Teams: Manche Teams bekommen zwei.` : `${p} ${p === 1 ? 'Profi' : 'Profis'}, jeder in einem anderen Team.`;
}

function vorbereitungHtml() {
  const losen = !!t.losen, spieler = t.spieler ?? [];
  const n = losen ? T.losTeams(spieler.length, t.teamgroesse) : t.teams.length;
  const rest = losen ? spieler.length - n * t.teamgroesse : 0;
  const liste = losen
    ? spieler.map(name => {
      const profi = (t.profis ?? []).includes(name);
      return `<div class="zeile"><span class="teams">${UI.esc(name)}</span>
        <button class="stern" aria-pressed="${profi}" aria-label="${UI.esc(name)} als Profi markieren" title="Profi" data-aktion="profi" data-name="${UI.esc(name)}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg></button>
        <button class="knopf leise" data-aktion="spieler-loeschen" data-name="${UI.esc(name)}">Löschen</button></div>`;
    })
    : t.teams.map(x => `<div class="zeile">
        <input class="feld teams" data-umbenennen="${x.id}" value="${UI.esc(x.name)}" maxlength="30">
        <button class="knopf leise" data-aktion="loeschen" data-id="${x.id}">Löschen</button></div>`);
  return `<h2>Einstellungen</h2>${einstellungenHtml()}
    <h2>Teilnehmer</h2>
    <div class="tabs" role="radiogroup" aria-label="Wie entstehen die Teams?">
      <button class="tab ${losen ? '' : 'aktiv'}" role="radio" aria-checked="${!losen}" data-aktion="modus" data-wert="">Teams eintragen</button>
      <button class="tab ${losen ? 'aktiv' : ''}" role="radio" aria-checked="${losen}" data-aktion="modus" data-wert="1">Spieler eintragen, Teams losen</button>
    </div>
    ${losen ? `<div class="formular" style="margin-top:14px"><label>Spieler pro Team
      <select class="feld" id="teamgroesse">${[1, 2, 3, 4].map(k => `<option ${k === t.teamgroesse ? 'selected' : ''}>${k}</option>`).join('')}</select></label></div>` : ''}
    <h3 style="margin-top:20px">${losen ? `Spieler (${spieler.length})` : `Teams (${n})`}</h3>
    <form id="neu" class="formular" style="margin-bottom:12px">
      <input class="feld" id="teamname" placeholder="${losen ? 'Name' : 'Teamname'}" maxlength="${losen ? 20 : 30}" required>
      <button class="knopf">Hinzufügen</button>
    </form>
    ${liste.length ? `<div class="liste">${liste.join('')}</div>` : ''}
    <p class="hinweis">${losen && spieler.length ? `${spieler.length} Spieler → ${n} Teams zu ${t.teamgroesse}${rest ? `, ${rest} ${rest === 1 ? 'Team bekommt' : 'Teams bekommen'} eine Person mehr` : ''}.<br>
      ${profiHinweis(n)}<br>` : ''}${vorschau(n)}</p>
    <button class="knopf" data-aktion="starten" ${n < 3 || n > 16 ? 'disabled' : ''}>${losen ? 'Teams und Gruppen auslosen, Turnier starten' : 'Gruppen auslosen und Turnier starten'}</button>
    ${regelnHtml()}
    ${linkHtml()}`;
}

function becherAuswahl(seite, wert) {
  return `<select class="feld" data-becher="${seite}" aria-label="Getroffene Becher">
    <option value="">–</option>${Array.from({ length: T.BECHER + 1 }, (_, i) => `<option ${wert === i ? 'selected' : ''}>${i}</option>`).join('')}
  </select>`;
}

function eingabeHtml(s, abbrechenAktion) {
  const [a, b] = UI.teamsHtml(t, s);
  const ids = T.teamsVon(t, s);
  return `<div class="becher-kopf">getroffene Becher</div>
    <div class="becher-zeile"><b>${a}</b>${becherAuswahl('a', s.becherA)}</div>
    <div class="becher-zeile"><b>${b}</b>${becherAuswahl('b', s.becherB)}</div>
    ${s.ko ? `<div class="sd">Bei Gleichstand – Sudden-Death-Sieger:
      ${ids.map((id, i) => `<label><input type="radio" name="sd-${s.id}" value="${id}" ${s.sieger === id ? 'checked' : ''}> ${[a, b][i]}</label>`).join('')}</div>` : ''}
    <div class="eingabe">
      <button class="knopf" data-aktion="ergebnis" data-id="${s.id}">Ergebnis speichern</button>
      <button class="knopf leise" data-aktion="${abbrechenAktion}" data-id="${s.id}">Abbrechen</button>
    </div>`;
}

function warumNicht(s) {
  if (T.teamsVon(t, s).includes(null)) return s.von.some(q => !q.startsWith('S:')) ? 'wartet auf Gruppenphase' : 'wartet auf Vorrunde';
  if (T.freierTisch(t) == null) return 'kein Tisch frei';
  return 'Team spielt gerade';
}

function turnierHtml() {
  const laufend = T.laufend(t).sort((a, b) => a.tisch - b.tisch);
  const offen = T.offen(t);
  const gespielt = t.spiele.filter(T.gespielt).reverse();
  const erstesStartbar = offen.find(s => T.startbar(t, s));
  return `${UI.championHtml(t)}
    <h2>Laufende Spiele</h2>
    ${laufend.length ? `<div class="admin-karten">${laufend.map(s => `
      <div class="admin-karte" data-spiel="${s.id}">
        <div class="admin-kopf"><div><p class="live-ort">Tisch ${s.tisch} · ${UI.esc(s.runde)}</p>${UI.uhr(t, s)}</div>${UI.glasHtml(t, s)}</div>
        ${eingabeHtml(s, 'abbrechen')}
      </div>`).join('')}</div>` : '<p class="leer">Gerade läuft kein Spiel – Zeit, nachzuschenken. Das nächste startest du direkt darunter.</p>'}

    <h2>Als Nächstes</h2>
    ${offen.length ? `<div class="liste">${offen.map(s => {
      const [a, b] = UI.teamsHtml(t, s);
      return `<div class="zeile"><span class="runde">${UI.esc(s.runde)}</span><span class="teams">${a} <span class="vs">vs</span> ${b}</span>
        ${s === erstesStartbar ? `<button class="knopf" data-aktion="starten-spiel" data-id="${s.id}">Starten an Tisch ${T.freierTisch(t)}</button>`
          : T.startbar(t, s) ? `<button class="knopf leise" data-aktion="starten-spiel" data-id="${s.id}">Vorziehen</button>`
          : `<span class="status">${warumNicht(s)}</span>`}</div>`;
    }).join('')}</div>` : '<p class="leer">Keine offenen Spiele mehr. Prost!</p>'}

    <h2>Gruppen</h2>${UI.tabellenHtml(t)}
    <h2>K.-o.-Runde</h2>${UI.koHtml(t)}

    <h2>Ergebnisse</h2>
    ${gespielt.length ? `<div class="liste">${gespielt.map(s => {
      if (bearbeite === s.id) return `<div class="zeile" data-spiel="${s.id}" style="display:block"><span class="runde">${UI.esc(s.runde)} – korrigieren</span>${eingabeHtml(s, 'korrektur-abbrechen')}</div>`;
      const [a, b] = UI.teamsHtml(t, s);
      return `<div class="zeile"><span class="runde">${UI.esc(s.runde)}</span><span class="teams">${a} <span class="vs">vs</span> ${b}</span>
        <span class="ergebnis">${UI.ergebnisText(s)}</span>
        ${T.korrigierbar(t, s) ? `<button class="knopf leise" data-aktion="korrigieren" data-id="${s.id}">Korrigieren</button>` : ''}</div>`;
    }).join('')}</div>` : '<p class="leer">Noch keine Ergebnisse. Der erste Becher wartet.</p>'}

    ${t.losen && !T.champion(t) ? `<h2>Nachzügler</h2>
    <form id="nachzuegler" class="formular">
      <input class="feld" id="nachzueglername" placeholder="Name" maxlength="20" required>
      <button class="knopf leise">In ein Team losen</button>
    </form>
    <p class="hinweis">Kommt in eins der kleinsten Teams, der Teamname wird ergänzt.</p>
    <h2>Spieler tauschen</h2>
    <form id="tauschen" class="formular">
      ${['tausch-a', 'tausch-b'].map(id => `<select class="feld" id="${id}" required aria-label="Spieler"><option value="">Spieler wählen …</option>
        ${t.teams.map(x => `<optgroup label="${UI.esc(x.name)}">${x.spieler.map(n => `<option>${UI.esc(n)}</option>`).join('')}</optgroup>`).join('')}</select>`).join('<span class="vs">mit</span>')}
      <button class="knopf leise">Tauschen</button>
    </form>
    <p class="hinweis">Die beiden wechseln das Team. Bisherige Ergebnisse bleiben beim Team.</p>` : ''}

    <h2>Einstellungen</h2>${einstellungenHtml()}
    ${regelnHtml()}
    ${linkHtml()}
    <div class="gefahrzone">
      <button class="knopf gefahr" data-aktion="neu-auslosen">Ergebnisse löschen und neu auslosen</button>
      <button class="knopf gefahr" data-aktion="alles-loeschen">Komplettes Turnier löschen</button>
    </div>`;
}

// ---------- Bedienung ----------

const becherWert = (box, seite) => {
  const v = box.querySelector(`[data-becher="${seite}"]`).value;
  return v === '' ? NaN : Number(v);
};

app.addEventListener('click', e => {
  const knopf = e.target.closest('[data-aktion]');
  if (!knopf) return;
  const id = knopf.dataset.id;
  switch (knopf.dataset.aktion) {
    case 'rueckgaengig': return rueckgaengig();
    case 'qr-drucken': { // eigenes Fenster mit nur dem Code, sonst druckt der Browser die ganze (leere) Seitenlänge mit
      const svg = document.querySelector('.qr').outerHTML.replace('#f6efe1', '#fff').replace('#1b1410', '#000');
      const w = open('', '_blank');
      if (!w) return meldung('Das Druckfenster wurde blockiert. Bitte Pop-ups für diese Seite erlauben.');
      w.document.write(`<!doctype html><title>QR-Code</title><style>@page{margin:0}body{margin:0;height:100vh;display:grid;place-items:center}svg{width:14cm;height:14cm}</style>${svg}`);
      w.document.close();
      w.focus();
      w.print();
      return;
    }
    case 'loeschen': return aktion(() => T.teamLoeschen(t, id), 'Team gelöscht');
    case 'spieler-loeschen': return aktion(() => T.spielerLoeschen(t, knopf.dataset.name), `${knopf.dataset.name} gelöscht`);
    case 'profi': return aktion(() => T.profiUmschalten(t, knopf.dataset.name), `Stern bei ${knopf.dataset.name}`);
    case 'modus': return aktion(() => { t.losen = !!knopf.dataset.wert; t.teamgroesse ??= 2; t.spieler ??= []; });
    case 'starten':
      if (confirm(t.losen ? 'Teams und Gruppen jetzt auslosen?' : 'Gruppen jetzt auslosen? Danach können keine Teams mehr hinzugefügt oder gelöscht werden.')) aktion(() => T.starten(t), 'Turnier gestartet');
      return;
    case 'starten-spiel': return aktion(() => T.spielStarten(t, id), `${T.spielById(t, id).runde} gestartet`);
    case 'abbrechen':
      if (confirm('Spiel abbrechen? Es landet wieder in der Warteliste.')) aktion(() => T.spielAbbrechen(t, id), 'Spiel abgebrochen');
      return;
    case 'ergebnis': {
      const box = knopf.closest('[data-spiel]');
      const sd = box.querySelector('input[type=radio]:checked')?.value ?? null;
      return aktion(() => {
        T.ergebnis(t, id, becherWert(box, 'a'), becherWert(box, 'b'), sd);
        bearbeite = null;
      }, `Ergebnis ${T.spielById(t, id).runde}`);
    }
    case 'korrigieren': bearbeite = id; return zeichnen();
    case 'korrektur-abbrechen': bearbeite = null; return zeichnen();
    case 'neu-auslosen':
      if (confirm(t.losen ? 'Alle Spiele und Ergebnisse löschen? Die Spieler bleiben, beim nächsten Start werden die Teams neu gelost.' : 'Alle Spiele und Ergebnisse löschen und zurück zur Team-Eingabe? Die Teams bleiben erhalten.')) aktion(() => T.zuruecksetzen(t), 'Neu auslosen');
      return;
    case 'alles-loeschen':
      if (confirm('Wirklich ALLES löschen, auch alle Teams?')) aktion(() => { t = T.neuesTurnier(); }, 'Turnier gelöscht');
      return;
  }
});

app.addEventListener('submit', e => {
  if (e.target.id === 'nachzuegler') {
    e.preventDefault();
    let team = null;
    return aktion(() => { team = T.nachzueglerHinzufuegen(t, document.getElementById('nachzueglername').value); }, 'Nachzügler')
      .then(() => team && meldung(`Spielt jetzt bei „${team.name}“.`, true));
  }
  if (e.target.id === 'tauschen') {
    e.preventDefault();
    const a = document.getElementById('tausch-a').value, b = document.getElementById('tausch-b').value;
    let ok = false;
    return aktion(() => { T.spielerTauschen(t, a, b); ok = true; }, `${a} und ${b} getauscht`)
      .then(() => ok && meldung(`${a} und ${b} haben getauscht.`, true));
  }
  if (e.target.id !== 'neu') return;
  e.preventDefault();
  const feld = document.getElementById('teamname');
  aktion(() => (t.losen ? T.spielerHinzufuegen(t, feld.value) : T.teamHinzufuegen(t, feld.value))).then(() => document.getElementById('teamname')?.focus());
});

app.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.umbenennen) return aktion(() => T.teamUmbenennen(t, el.dataset.umbenennen, el.value));
  if (el.id === 'name') return aktion(() => { t.name = el.value.trim().slice(0, 40) || T.neuesTurnier().name; });
  if (el.id === 'tische') return aktion(() => { t.tische = Number(el.value); });
  if (el.id === 'regeln') return aktion(() => { t.regeln = el.value.slice(0, 4000); }, 'Regeln geändert');
  if (el.id === 'teamgroesse') return aktion(() => { t.teamgroesse = Number(el.value); });
  if (el.id === 'zeit') return aktion(() => {
    const m = Number(el.value);
    if (!Number.isInteger(m) || m < 5 || m > 60) throw new Error('Spielzeit zwischen 5 und 60 Minuten.');
    t.spielzeitMin = m;
  });
});

start();
