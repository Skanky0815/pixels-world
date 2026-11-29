# Reduzierter Browser-Prüfvertrag

Rico hat #434 am 29.11.2026 ausdrücklich vor die Beta vorgezogen.
Dieser Vertrag ersetzt die frühere automatisierte Raum-/UI-Vollmatrix.
Historische Befunde in der Grafikdokumentation bleiben als damalige Ergebnisse erhalten.

| Verbleibender Bereich   | Prüfung                                                                                                                                |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Steuerung im Testzimmer | Pfeile, optionales WASD, Sprung/Luftsteuerung, Greifen/Klettern, gleichzeitige Touch-Eingaben, Freigabe bei Abbruch/Fokusverlust/Reset |
| Objekte im Testzimmer   | Reale Kontakte, Schäden, begrenzte Ketten, Pause, Reset, Punkte und Objekt-Audio; Katalogvarianten werden isoliert geladen             |
| Ein Spieldurchlauf      | Einführung, Chaos, Pause, Rundentimer, Saras Heimkehr/Licht, Pixels Rückkehr, Dialog, erfolgreiche Versöhnung, Ergebnis und Albumfund  |

## Bewusst entfernte Automatisierung

- Wiederholte vollständige Runden für jedes Objekt, Zimmer und Ergebnis.
- DEV-Raum-, Animationsvorschau-, Render-/Kamera- und Bildschirmgrößenmatrizen.
- Feste Sara-/Ball-Bildreferenzen einschließlich ausschließlich dafür nötiger Helfer.
- Separate Landingpage-, Rechtsseiten-, Navigation-, Speicher- und PWA-Browsermatrizen
  einschließlich ihrer Update-Server/Altclient-Fixtures.

Die zugehörigen nicht mehr benötigten Specs, Hilfsdateien und Referenzbilder werden
entfernt, nicht nur aus einer Testauswahl ausgeblendet. Gemeinsame Objektaufbauten
bleiben, soweit sie von Testzimmer- oder Modellprüfungen genutzt werden.

## Ausführung und Grenzen

`check:pr` verwendet denselben reduzierten Browserumfang wie die CI. Das Testzimmer
wird in drei disjunkte Gruppen verteilt; der Spieldurchlauf läuft einmal in einer
eigenen Gruppe. Es gibt keinen zusätzlichen Smoke-Ablauf mit einer zweiten Runde.
`test:e2e:full` beziehungsweise die Release-QA verwenden für diesen einen Ablauf
Produktionszeiten. Automatische Retries bleiben aus.

Unit-Tests, Typprüfung, Lint, Formatierung, Build, Importgrenzen, Asset-/Exportprüfungen
und Release-/Pages-Gates bleiben bestehen. Die Auswahltests lesen die tatsächlichen
Playwright-Test-IDs und prüfen vollständige, doppelfreie CI-Zuordnung sowie genau
einen Integrationstest.

Die kleinere Suite prüft bewusst weniger Browserzustände. Vor Veröffentlichung
bleiben Spiel/Assets, Landingpage, Rechtsseiten, DE/EN, PWA-Updates und echte mobile
Geräte gemäß [CONTRIBUTING](../../CONTRIBUTING.md#manueller-spieltest) manuell zu prüfen.
Eine bestandene Suite schließt die vollständige Grafik-/Hardwareabnahme #409 nicht ab.
Aktuelle Fallzahlen und Laufzeiten gehören in den PR beziehungsweise Actions.
