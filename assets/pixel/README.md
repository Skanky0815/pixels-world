# Pixel: 32×32-Animationen

## Freigegebener Figurenpilot (#403)

`overhaul-pilot-v1/` enthält den separat reviewbaren Entwurf des vollständigen
Figurensets: 51 Posen und 21 auswählbare Abläufe. Die Spielgrafiken bleiben
unverändert. Vorschau im Dev-Server:
[/overhaul-pilot.html](http://127.0.0.1:5392/overhaul-pilot.html), mit Idle-Referenz,
Animation, Spielgröße/Vergrößerung, Spiegelung, Pause und Einzelschritt für beide Figuren.

Unter `/overhaul-pilot.html#room-pilot` laufen dieselben Sprites gemeinsam mit Sara
vor der neuen [Wohnzimmerkulisse](../environment/living-room/overhaul-pilot-v1/README.md).
Laufprobe und freie Posen verwenden dieselben Größen und Bodenanker wie der
Einzelvergleich. Die Figuren sind getrennte, live animierte Ebenen.

Die unveränderten Imagegen-Originale und die bestätigte gemeinsame Figurenstudie
liegen unter `overhaul-pilot-v1/sources/`; vollständiger Prompt und Referenzrolle in
[generation-prompts.md](overhaul-pilot-v1/generation-prompts.md).
`node tools/assets/prepare-overhaul-pilot.mjs` exportiert Pixel reproduzierbar.
Pixel erhält 3×3 Zellen à **160×160**, eine Idle-Höhe von **120 Quellpixeln**
und die Pfotenzeile **151**. Zusätzliche transparente Breite lässt Platz für den
Lauf und den aufgerichteten Schwanz. Bei Faktor **0,5** entspricht die sichtbare
Idle-Höhe den bisherigen **60 Spielpixeln**; die Exportauflösung ist viermal höher.

Idle und Lauf verwenden **einen einzigen Quellmaßstab**. Die gemeinsame horizontale
Verschiebung wird aus Idle 0 bestimmt; Bodenkontakt wird je Pose an derselben
Pfotenzeile ausgerichtet. Keine individuelle Skalierung der Frames. Nearest Neighbor,
binäres Alpha ab 192 und unveränderte abgetastete RGB-Werte; keine alte Palette auf
den neuen Stil erzwingen. Raster, Quellbounds, Skalierung und Clips stehen in
`overhaul-pilot-v1/metadata-v1.json`. Der verbindliche [Grafikstandard](../visual-standard.md) ist freigegeben;
die Einbindung ins Produktionsspiel folgt nach #404.

Die zusätzlichen Sheets `movement-v1.png` (12 Posen), `interactions-v1.png`
(12) und `charm-v1.png` (18) verwenden **192×192**-Zellen, Pfotenzeile **183**
und Faktor **0,5**. Die größere Zeichenfläche erhält Platz für Sprung, langen
Schwanz und Rückenlage. Jedes Quellenblatt wird genau einmal über seine erste
Idle-Pose auf 120 Quellpixel Höhe kalibriert; tiefere oder gestreckte Posen werden
nicht einzeln vergrößert. Die zugehörigen `*-metadata-v1.json` dokumentieren
Quellbounds, Anker, Abspielreihenfolgen und Geschwindigkeiten; die Deklarationen
stehen in [overhaul-action-sets.mjs](../../tools/assets/overhaul-action-sets.mjs).

Abgedeckt sind sämtliche bisherigen Bewegungs- und Charme-Aktionen, zusätzlich
Fressen und Ruhen. Rückansicht für Klettern/Rutschen, echte Rückenlage statt
gedrehtem Sitzsprite. Bauchzeigen spielt das Hinlegen einmal und wiederholt dann
nur die Atemphase. Aufrichten und Landung halten ihre Endpose; „Neu abspielen“
startet sie erneut. Die Vorschau ersetzt keine Produktions-Spielaufnahmen.

Zwei zusätzliche, separat generierte Übergänge ergänzen Hinlegen/Rollen und den
Rückweg zum Sitzen. Das erste Bild in `sources/pixel-charm-transitions-source-v1.png`
dient ausschließlich der Maßstabskalibrierung; die beiden folgenden werden als
Frames 16/17 angehängt. Bestehende Posen bleiben erhalten. Herkunft und Skalierung
der Zusatzquelle stehen unter `additionalSources` in den Charme-Metadaten.

Die Korrekturquellen `pixel-movement-source-v2.png` und
`pixel-interactions-source-v2.png` wechseln beide Vorderpfoten beim Klettern ab
und ergänzen ein sichtbares Mund-Auf/Zu beim Fressen. Der Export übernimmt nur
die vier Kletter- und zwei Fressposen; die übrigen Frames bleiben bytegleich.
Die Auswahl steht in `tools/assets/overhaul-corrections.mjs`, die Quelle und
Kalibrierung jeder Ersetzung im Metadatenfeld `corrections`.

## Bisherige Spielanimationen

`pixel-idle-master.png` ist Ricos bestätigter Stand-Sprite v3. Frame 0 in `pixel-sheet.png` ist bytegenau dieser Master. Das Sheet enthält 25 transparente Zellen à 32×32 auf 160×160 Pixeln; `pixel-sheet-preview.png` zeigt es fünffach vergrößert.

| Frames | Darstellung                               |
| ------ | ----------------------------------------- |
| 0–2    | Sitzen, Atmen, Blinzeln                   |
| 3–4    | Zusätzliche Standposen, derzeit ungenutzt |
| 5–9    | Seitlicher Laufzyklus, links gespiegelt   |
| 10–12  | Aufstieg, Scheitelpunkt, Fall             |
| 13–14  | Landung und Aufrichten                    |
| 15–18  | Klettern in Rückansicht                   |
| 19     | Festhalten/Rutschen in Rückansicht        |
| 20–22  | Kratzen                                   |
| 23–24  | Knabbern                                  |

Mit dem eingebauten Bildwerkzeug anhand des bestätigten Masters erstellt; Originalprompt: `generation-prompt.md`. `pixel-sheet-source.png` ist die größere generierte Vorlage. Ihr Abstandsraster ist für direkte Engine-Nutzung zu ungenau.

`node tools/assets/prepare-pixel-sheet.mjs` extrahiert 25 zusammenhängende Figuren und packt sie reproduzierbar per Nearest Neighbor. Schwache Alpha-Artefakte werden bei der Figurensuche ignoriert; übernommene Motivpixel behalten ihre Alpha-Werte. Pro Bewegungsgruppe gilt eine gemeinsame Skalierung. Bodenposen enden auf Zeile 30. Das Skript zeichnet keine Posen; Frame 0 wird aus dem Master übernommen.

Abspielreihenfolge und Geschwindigkeit: `game/play/actors/pixel-animations.ts`. Gameplay bestimmt die Animation; Frames steuern weder Kollisionen noch Schaden. Die Quelldaten bleiben 32×32. Die Grunddarstellung im Spiel ist ohne Glättung 2× groß (64×64); die horizontal zentrierte Kollisionsfläche skaliert von 26×26 Quellpixeln auf 52×52 Spielpixel. Der Produktionsbuild lädt nur das gepackte Sheet.

Das Ballspiel verwendet unveränderte Sitz-/Blinzelbilder 0/2, Laufbilder 5–9 und Pfotenposen 20–22 aus diesem Sheet. Hin-/Rückweg, kleine Schritte und beide Richtungswechsel sind im gemeinsamen Zeitprofil `game/play/domain/ball-play.ts` hinterlegt und über `/ball-play-preview.html` im Dev-Server reproduzierbar. Sitz-/Laufbilder bleiben 2×, die Pfotenposen 2,5× groß. Der bestehende Lieblingsball bleibt ebenfalls unverändert; nur Position und Rotation der Darstellung bewegen sich.

Die Laufposen werden aus `pixel-walk-source.png` übernommen: kompakter Körper, größerer Kopf und aufgerichteter Schwanz halten die Figur auch beim Gehen annähernd so hoch wie den Idle. Dadurch muss ein langgestreckter Lauf nicht mehr in dieselbe quadratische Zelle hineingeschrumpft werden. Alle fünf Laufbilder sind mindestens 27 Quellpixel hoch (Idle: 30). Unit-Tests sichern diese Untergrenze ab. Die übrigen Posen und der bestätigte Master bleiben erhalten.

Ein separates sichtbares Sprite folgt dem festen Physikkörper am Pfotenanker. Gestreckte/geduckte Posen (Sprung, Fall, Landung, Kratzen, Knabbern) verwenden einen größeren Faktor als 2, weil ihre ursprünglichen Köpfe/Rümpfe im Sheet kleiner ausfallen. Ihre Zeichenfläche ist 94×94 für Sprung/Fall/Landung, 80×80 beim Knabbern und Kratzen; transparente Ränder und die Haltung bestimmen die tatsächliche Silhouette. Idle und korrigierter Lauf verwenden Faktor 2; Klettern und Rutschen Faktor 2,5 (80×80-Zeichenfläche). Die Textur wird weiterhin ohne Glättung gezeichnet; Knabbern und Kratzen wurden im direkten Vergleich zum Idle auf eine gemeinsame 80×80-Zeichenfläche abgestimmt. Die Physik bleibt durchgehend 52×52. [Korrektur-Prompt](walk-correction-prompt.md).

## App-Icons exportieren

`node tools/assets/prepare-app-icons.mjs` erzeugt die Icons reproduzierbar aus Pixels
bestätigtem Idle-Master. Der Ausschnitt zeigt seinen Kopf; das maskierbare Icon
hält die Figur im sicheren zentralen Bereich. Die Dateien stehen unter
`public/icons/` und werden lokal ausgeliefert.
