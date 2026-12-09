# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Turnierleitung:** eine Person (der Gastgeber oder jemand, den er bestimmt) an einem zentralen Gerät (Laptop oder Tablet). Trägt Teams ein, startet Spiele, trägt Becherzahlen ein, korrigiert Fehler. Steht mitten in der Party, wird oft unterbrochen, muss schnell und fehlerfrei eintragen.
- **Mitspielende und Gäste:** öffnen die Live-Ansicht per Link oder QR-Code auf dem eigenen Handy. Wollen wissen: Wann spielen wir, gegen wen, an welchem Tisch, wie steht die Gruppe, wer ist weiter.

## Product Purpose
Ein einzelnes Bierpong-Turnier auf einer Geburtstagsparty planen, leiten und live anzeigen. Erfolg: Niemand muss fragen „Wer ist als Nächstes dran?“, es gibt keinen Streit über Ergebnisse, und das Turnier ist in einem Abend durch.

## Positioning
Gebaut für genau ein Turnier: **„Big B's Bierpong Battle“**, Bens Geburtstagsparty.
Keine generische Turnier-Software. Nur eine Person trägt ein, deshalb sieht jeder Gast denselben, verlässlichen Stand.

## Operating Context
- Privatparty in einer Wohnung oder WG, abends, Musik, Leute stehen, Getränke in der Hand.
- Handys werden kurz zwischendurch angeschaut, oft einhändig, bei gemischtem bis gedämpftem Licht.
- Ungefähr 6 bis 7 Teams zu zweit, 1 bis 2 Tische, 6 Becher pro Seite, maximal 20 Minuten pro Spiel.
- Ablauf: Gruppenphase (Sieg 2, Unentschieden 1, Niederlage 0), dann Halbfinale und Finale. Im K.-o. entscheidet bei Gleichstand ein Sudden Death.

## Capabilities and Constraints
- Zwei Seiten: `admin.html` (Turnierleitung, mit PIN) und `index.html` (Live-Ansicht, nur lesen, aktualisiert sich alle 3 s).
- Statisches HTML, CSS und Vanilla-JavaScript, kein Build-Schritt. Gehostet auf GitHub Pages, Daten in Supabase.
- Keine Schriften oder Assets von Google-Servern (DSGVO). Schriften nur aus dem Projekt selbst oder vom System.
- Regeln und Turnierlogik stehen in KONZEPT.md und `turnier.js` und sind keine Designfragen.

## Brand Commitments
- Der Turniername ist fest: „Big B's Bierpong Battle“. Die B-Alliteration gehört zur Identität.
- Ton: Party unter Freunden, mit Augenzwinkern, nicht steif.
- Der bisherige Look (an die KIXX-ELO-Rangliste angelehnt) ist ausdrücklich nicht bindend.

## Evidence on Hand
Es gibt keine Fotos, kein Logo und keine Sponsoren. Nichts davon darf erfunden werden.

## Product Principles
1. Der Stand ist auf einen Blick klar: Wer spielt jetzt, wer kommt als Nächstes, wie steht die Tabelle.
2. Eintragen ist schneller als Erklären: Die Turnierleitung braucht pro Spiel höchstens ein paar Taps.
3. Es ist eine Party, kein Büro. Persönlichkeit ja, aber nie auf Kosten der Lesbarkeit.
4. Ein Gerät schreibt, alle anderen lesen.

## Accessibility & Inclusion
Gut lesbar bei gedämpftem Licht und auf kleinen Handys. Ausreichende Kontraste, große Tippziele bei der Turnierleitung.
