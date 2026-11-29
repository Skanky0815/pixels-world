# Grafikstandard · Visual Overhaul (#403)

Umsetzung und Messwerte: [Renderingpilot / Master-Asset-Strategie](rendering-strategy.md).

Rico hat den gemeinsamen Pixel-/Wohnzimmerpiloten, Saras neue Proportionen sowie
deren Idle und Lauf am 29.11.2026 lokal freigegeben. Dieser Standard ist die
Grundlage für Rendering #404, Master-Assets #408 und die folgende Produktion
#405–#407. Das Wohnungskonzept aus #180 bleibt die Art Direction.

## Stil und Palette

Feine, tatsächlich neu gezeichnete Pixel-Art mit kleinen klaren Farbclustern,
dünnen dunklen, materialbezogenen Konturen und abgestuften Schatten. Keine
Vergrößerung der bisherigen groben Rastergrafiken als Ersatz für neue Details.
Die freigegebenen Quellen sind die verbindlichen visuellen Referenzen:

- [Pixel](pixel/README.md): kompakte graubraune Tabby-Katze, grüne Augen, rosa Ohren,
  cremeweiße Schnauze, Brust und Pfoten, dunkle Stirnzeichnung und Ringelschwanz.
- [Sara](sara/overhaul-proportions-v2/README.md): etwa vier Kopfhöhen, längere Beine,
  schwarze eckige Brille, grüne Augen, blonder Pferdeschwanz mit dunklem Ansatz und
  zwei Strähnen, anthrazitfarbener Hoodie, dunkle zerrissene Jeans, schwarze Boots.
- [Wohnzimmer](environment/living-room/overhaul-pilot-v1/README.md): bewohnter
  Berliner Altbau, warmes Grau/gebrochenes Weiß, anthrazitfarbenes Sofa, dunkles
  Holz/Metall, Aubergine-Akzente, Pflanzen und persönliche Wanddekoration;
  warmes Herbstlicht fällt vom Fenster in den Raum.

Die Palette wird nach diesen Material- und Figurenfarben geführt. Helle
Gesichter/Pfoten und dunkle Konturen erhalten die Lesbarkeit in Spielgröße.
Es gibt keine nachträgliche globale Reduktion auf die alte 24-Farben-Palette und
kein Dithering beim Export; die abgetasteten RGB-Werte bleiben erhalten.
Figuren bekommen neutrales Licht, damit späteres Fensterlicht nicht doppelt
eingebrannt wird. Die Konzeptkulisse besitzt zunächst eine feste Lichtstimmung;
getrennte Licht-/Fensterebenen bei #406 vorbereiten, Tageszeit/Wetter #138 später.

## Raster, Größen und Anker

Ziel sind etwa vier tatsächliche Texturbildpunkte pro bisherigem Outline-Pixel
je Achse. Der alte Figurenexport verwendet Faktor 2, der neue Faktor 0,5:
entsprechend steigt die Texturdichte bei gleicher sichtbarer Größe um Faktor 4.
Das logische Raummaß bleibt 960×540. Saras sichtbare Verdopplung ist eine bewusst
freigegebene Proportionsänderung und gilt nach #404 auch im Spiel.

| Figur | Alte sichtbare Idle-Höhe | Neue sichtbare Idle-Höhe | Neue Texturhöhe der Idle-Figur | Exportzelle / Sohlenzeile             |
| ----- | -----------------------: | -----------------------: | -----------------------------: | ------------------------------------- |
| Pixel |                       60 |                       60 |                            120 | 160×160 / 151; Aktionen 192×192 / 183 |
| Sara  |                      120 |                      240 |                            480 | 384×576 / 539                         |

Pixel reicht Sara ungefähr bis zum Knie. Eine gemeinsame Bodenlinie und feste
Origins gelten über alle Posen; Quellenblätter erhalten genau einen über ihre
Idle-Pose bestimmten Maßstab. Bewegte Füße, Haar oder eine Hocke dürfen keine
individuelle Neuskalierung auslösen. Sara wird horizontal am Hoodie-Rumpf
ausgerichtet; laufende Füße dürfen den Körper nicht hin und her versetzen.
Transparente Ränder bleiben um die vollständige Silhouette erhalten.

Nearest Neighbor und binäres Alpha (deckend ab 192, sonst transparent) gelten für
Figurenexporte. Das Renderziel und CSS verwenden keine Bildglättung. Gemeinsame
Master-Assets für Desktop, Tablet und Mobile bevorzugen; eigene Ableitungen nur
bei nachgewiesenem Qualitäts-, Speicher- oder Ladezeitbedarf aus #408.
Die Raumquelle ist ein 1672×941-Konzeptbild; finale getrennte Raumassets unter
#406 benötigen eigene native Details passend zur Texturdichte, kein bloßes
Hochskalieren dieses Bildes als fertiges Produktionsset.

## Abgenommener Pilot und Reproduktion

`/overhaul-pilot.html` zeigt den freigegebenen Stand gemeinsam im Wohnzimmer,
Laufprobe, freie Posen und den Einzelvergleich mit Spiegelung, Pause und
Einzelschritt. Direkter Desktop-Kamera-/Dialogvergleich:
`/overhaul-pilot.html?proportions=redesign&camera=game#room-pilot`.
Das Kamera-Preset teilt den Desktop-Zoom 1,35 mit dem Spiel und verwendet den
vorhandenen Dialograhmen, Portrait und Wohnzimmertext. Es ist eine Canvas-Probe;
die responsive Phaser-Kamera wird in #404/#408 geprüft.

Pixel besitzt 51 Posen/21 auswählbare Abläufe, Sara vier Idle- und acht Laufposen.
Zusätzlich sind zwölf neue Sara-Reaktionsposen und sechzehn Kontakt-/Aufrichtposen
[als lokaler Produktionsentwurf](sara/production-v1/README.md) vorhanden; diese
wurden inzwischen zusammen mit den Raumgrafiken lokal abgenommen. Die Figurenprüfung zeigt auch
Reaktionen, Kopfstreicheln, Bauchkontakt und Aufrichten.
Saras freigegebener Stand bleibt als Referenz links sichtbar. Die überholten
kleineren Sara-Pilotstände, Kontaktstudien und Vergleichsvarianten sind entfernt.
Die noch benötigten Produktionsgrafiken bleiben bis zu ihrer Ablösung erhalten.

Unveränderte Imagegen-Quellen und vollständige Prompts liegen in den jeweiligen
Asset-Familien; die verlinkten Anleitungen enthalten Herkunft und Referenzrollen.
Die folgenden Exporte laufen ausschließlich mit Repository-Eingaben:

```sh
node tools/assets/prepare-overhaul-pilot.mjs
node tools/assets/prepare-sara-proportions.mjs
node tools/assets/prepare-sara-proportions-animation.mjs
```

Metadaten dokumentieren Raster, Quellbounds, Maßstab, Anker und Clipfolgen.
Gezielte Prüfungen kontrollieren Transparenz, Zellränder, feste Sohlen,
Rumpfstabilität, Aktionsabdeckung, Pfoten-/Fresskorrekturen und Wiedergabe.
Der Produktionsbuild enthält diese DEV-Seite nicht. Die freigegebenen Figurenmaster
werden im Produktionsentwurf gemeinsam vom Spiel und der Figurenprüfung verwendet,
ohne doppelte Bilddateien.

## Übergang in die Produktion

#404 hat die Darstellungsgrenze vorbereitet. Der lokale Produktionsentwurf bindet
die vollständigen neuen Sets standardmäßig ein, ohne Pixels logische Größe,
Kollisionen, Objektpositionen oder Spiellogik beiläufig zu verändern. Saras
freigegebene sichtbare Höhe von 240 muss dort ausdrücklich übernommen und gegen
Tür, Kamera, Dialog und Heimkehrablauf geprüft werden. Bestehende Möbel/Plattformen
werden durch die Konzeptkulisse noch nicht neu positioniert. Für die anschließend
von Rico gewünschte Türgröße gilt die dokumentierte
[Tür-/Regalanpassung](environment/overhaul-v1/README.md#art-direction-und-aufteilung).

#405–#407 produzieren anschließend die vollständigen Sets einschließlich Saras
Reaktionen und Kontaktanimationen im neuen Maßstab. Die fertigen Räume aus
#58/#59 gehören zum Umfang der Umgebungsüberarbeitung. #409 prüft abschließend
alle Räume/Zustände und Geräteklassen; Credits #413 und finale Spielaufnahmen
für die Landingpage verwenden denselben freigegebenen Stil.

## Abgenommene Konturglättung

Nach Ricos Sichtprüfung erhalten Pixel, Sara und freigestellte Gegenstände eine
schmale Konturglättung mit25/50/75%-Deckkraft. Sie schwächt harte Randzacken ab,
erhält innere Materialdetails und gilt für alle Animationszellen. Die binären
Master-/Exportquellen bleiben unverändert; die gemeinsame Darstellung und der
DEV-Vergleich sind in der [Renderingstrategie](rendering-strategy.md#freigegebene-konturglättung)
dokumentiert.
