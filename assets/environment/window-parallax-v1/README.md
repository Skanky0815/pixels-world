# Gemeinsame Außenansicht · Fenster-Parallax

Mit eingebautem Imagegen erzeugtes, neutrales Himmel-/Baumpanorama. Das
unveränderte Original liegt unter `sources/window-outside-source-v1.png`;
[vollständiger Prompt und Referenzrolle](generation-prompts.md) bleiben erhalten.

`node tools/assets/prepare-window-parallax.mjs` erzeugt reproduzierbar
`window-outside-v1.png` (384×256, deckend) und `metadata-v1.json`. Nearest Neighbor,
unveränderte abgetastete RGBA-Werte, keine Palette-Reduktion. Die gemeinsame
Textur benötigt 393.216 B reine RGBA-Bildfläche (0,375 MiB), unabhängig von der
Anzahl der Fenster.

Der lokale Renderingpilot verwendet dieses Panorama in allen bisherigen
Fenstertypen. Rahmen und Fensterbank bleiben an ihren vorhandenen Positionen.
Eine Canvas-Geometriemaske begrenzt die Außenansicht auf die Glasöffnungen;
Vordergrundobjekte werden weiterhin danach gezeichnet. Die vorhandenen
Fensterbilder werden nicht verändert oder ein zweites Mal als neue Rahmen
gespeichert. Für die endgültigen Assets #406 sind Rahmen/Glas und Außenansicht
bereits bei der Erstellung getrennt vorzusehen.

Der Versatz folgt ausschließlich der realen Weltkamera, horizontal mit 4 %,
vertikal mit 2,5 %, begrenzt auf ±12/±4 Spielpixel. Das halbe Spielpixelraster
vermeidet subpixeliges Flimmern. 20 % Überstand verhindern leere Ränder. Eine
ruhende Kamera erzeugt keine eigenständige Bewegung; reduzierte Bewegung und der
Schalter „Fenstertiefe“ setzen den Versatz auf null. Szene, Physik, Lichtquellen
und Fensterlichtstrahl bleiben unabhängig davon an ihren Weltkoordinaten.

Vorschau: `/play.html?art=overhaul&room=living-room`. Unter „Grafik & Licht“ lässt
sich die Fenstertiefe vergleichen. Der Effekt bleibt wie der übrige Renderingpilot
DEV-only; vollständiger [Rendering-/Lichtvertrag](../../rendering-strategy.md).
