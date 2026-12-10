# Bierpong-Turnier

Web-App für ein Bierpong-Turnier: Die Turnierleitung trägt an **einem** Gerät alles ein,
alle Mitspielenden sehen Spielplan, Tabellen, K.-o.-Baum und Countdown live am Handy.
Regeln und Modus: siehe [KONZEPT.md](KONZEPT.md).

- `index.html` – Ansicht für alle (nur lesen)
- `admin.html` – Turnierleitung (mit PIN)

## Einrichten (einmalig, ca. 15 Minuten)

### 1. Supabase (Datenbank)
1. Auf <https://supabase.com> einen kostenlosen Account anlegen und ein neues Projekt erstellen
   (Region: Frankfurt). Das Datenbank-Passwort brauchst du für die App nicht.
2. Links **SQL Editor** öffnen → Inhalt von `supabase.sql` hineinkopieren.
3. In der Zeile `insert into public.admin (pin) values ('HIER-DEINE-PIN');` eine eigene PIN eintragen
   (mindestens 8 Zeichen, z. B. `becher2026x`). → **Run**.
4. Die **Project URL** und den öffentlichen Schlüssel in `config.js` eintragen:
   - **URL:** `https://<projekt-id>.supabase.co`. Die Projekt-ID steht in der Adresszeile des Dashboards
     (`supabase.com/dashboard/project/<projekt-id>`). Alternativ: **Project Settings → Data API → Project URL**
     oder oben im Projekt auf **Connect** klicken.
   - **Schlüssel:** **Project Settings → API Keys** → **Publishable key** (bzw. „anon“ unter *Legacy API Keys*).
   ```js
   export const SUPABASE_URL = 'https://xxxx.supabase.co';
   export const SUPABASE_KEY = 'eyJ...';   // oder 'sb_publishable_...'
   ```
   Niemals den **service_role**/**secret**-Schlüssel eintragen.

### 2. GitHub Pages (Webseite)
1. Auf GitHub ein neues Repository anlegen (öffentlich) und alle Dateien dieses Ordners hochladen.
2. Im Repo: **Settings → Pages → Source: Deploy from a branch → main / (root)** → Save.
3. Nach 1–2 Minuten ist die App erreichbar unter `https://<dein-name>.github.io/<repo-name>/`.
   - Turnierleitung: `…/admin.html`
   - Für alle: `…/` (diesen Link als QR-Code an die Tische, z. B. über „Teilen → QR-Code“ im Browser)

### Wichtig vor dem Turnier
Supabase pausiert kostenlose Projekte nach etwa einer Woche ohne Nutzung.
Am Turniertag (oder kurz vorher) einmal `admin.html` öffnen und prüfen, dass es lädt.
Falls pausiert: im Supabase-Dashboard das Projekt mit **Restore** wieder aufwecken.

## Checkliste für den Partyabend

**Am Vortag**
- [ ] `admin.html` einmal öffnen und anmelden. Supabase pausiert Projekte nach einer Woche ohne Zugriff.
- [ ] Testturnier löschen („Komplettes Turnier löschen“).

**Kurz vor dem Start**
- [ ] Turnierleitung öffnen. Steht oben „Es gibt eine neue Version“, auf **Neu laden** tippen.
- [ ] Turniername, Tische und Spielzeit einstellen.
- [ ] Teilnehmer: **Teams eintragen** oder **Spieler eintragen, Teams losen** (Spieler pro Team wählen,
      die Besten mit dem Stern markieren, dann landen sie in verschiedenen Teams).
- [ ] **Regeln** gemeinsam festlegen und im Feld „Regeln“ anpassen. Gespeichert wird beim Verlassen des Felds.
- [ ] QR-Code unter „Für alle Mitspielenden“ herumzeigen. Gäste wählen oben „Wer bist du?“ und tippen
      „Benachrichtigen, wenn ich dran bin“. iPhone: vorher Teilen → „Zum Home-Bildschirm“ und von dort öffnen.
- [ ] Turnier starten.

**Während des Turniers**
- Bei **Als Nächstes** auf **Starten an Tisch 1** tippen, der Countdown läuft. „Vorziehen“ startet ein späteres Spiel früher.
- Nach dem Spiel die Becher beider Teams wählen → **Ergebnis speichern**. Im K.-o. bei Gleichstand den Sudden-Death-Sieger anhaken.
- Vertippt? **Korrigieren** unter „Ergebnisse“ oder oben **Rückgängig** (macht die letzte Aktion rückgängig, auch Löschen).
- Kein WLAN? Oben erscheint „Nicht gespeichert“, die App speichert von selbst, sobald die Verbindung zurück ist.
- Nachzügler (nur im Losmodus): unter „Nachzügler“ eintragen, sie kommen in eins der kleinsten Teams.
- Die Turnierleitung möglichst nur auf **einem** Gerät benutzen. Ein zweites übernimmt Änderungen nach spätestens
  10 Sekunden, gleichzeitiges Tippen auf beiden kann aber eine Eingabe verwerfen (die App sagt dann Bescheid).

**Nach Änderungen am Code:** in `version.js` die Version hochzählen, sonst bekommen offene Geräte keinen Hinweis zum Neuladen.

## Lokal ausprobieren (ohne Supabase)
Mit leerer `config.js` läuft die App im **Testmodus**: Daten bleiben nur im Browser, jede PIN wird angenommen.
```bash
python3 -m http.server 8765
```
Dann <http://localhost:8765/admin.html> und in einem zweiten Tab <http://localhost:8765/> öffnen.

Tests der Turnierlogik: `node --test`
