# Wohnzimmer · Stil- und Maßstabsprobe (#180/#403)

`sources/room-concept-v1.png` bewahrt den abgestimmten Wohnungskonzeptentwurf.
`sources/room-empty-source-v1.png` ist die unveränderte, mit eingebautem Imagegen
bereinigte Raumquelle: 1672×941, deckend, ohne eingemalte Sara oder Pixel.
Die vollständigen [Prompts und Referenzen](generation-prompts.md) bleiben erhalten.

Die lokale Dev-Seite `/overhaul-pilot.html#room-pilot` zeichnet die Kulisse und die
separaten, von Rico abgenommenen [Pixel](../../../pixel/README.md)- und
[Sara-Animationen](../../../sara/README.md) live auf dieselbe Zeichenfläche.
Das logische Raummaß bleibt 960×540, der Bodenanker liegt bei y=468; sichtbare
Idle-Höhen sind Pixel 60 und Sara 240. Die Zeichenfläche verwendet zwei Bildpunkte
pro logischem Pixel und Nearest Neighbor. Die Raumquelle wird direkt geladen.

Idle, Laufprobe und freie Posen teilen Größenverhältnis und Bodenanker. Pause,
Einzelschritt und Neustart steuern auch die Laufprobe. Figurenpositionen und
Pixels Auflagehöhe lassen sich in den freien Posen einstellen. Native 1:1-Ansicht
und Vergrößerung bleiben auf schmalen Bildschirmen innerhalb der Raumansicht
scrollbar. Überholte Proportionsvergleiche und Kontaktstudien sind entfernt.

Die Ansicht „Spielkamera + Textbox · Desktop“ zeigt einen 16:9-Ausschnitt mit dem
gemeinsamen Desktop-Zoom 1,35 und den Heimkehrpositionen des Spiels. Der Dialog
verwendet den vorhandenen Rahmen, das aktuelle Sara-Portrait und die ruhigen
Wohnzimmertexte; „Weiter“ wechselt die Zeile. Direkt mit Saras freigegebenem Idle:
`/overhaul-pilot.html?proportions=redesign&camera=game#room-pilot`.
Dies ist eine Canvas-Vorschau des Desktop-Ausschnitts; die responsive Phaser-Kamera
und ihre mobilen Reservierungsflächen laufen hier noch nicht.

Dies ist eine Konzeptkulisse zur gemeinsamen Stilabnahme. Möbel sind hier noch
keine einzelnen interaktiven Objekte; bestehende Produktions-Kollisionsflächen
und Objektpositionen werden nicht daraus neu abgeleitet. Die Lichtstimmung ist
Teil des Wohnungskonzepts; dynamische Beleuchtung und Tageszeit/Wetter aus #138
benötigen später getrennte Licht-/Umgebungsebenen. Der Render-/Interaktionspilot
für Produktionsassets folgt unter #404 nach der gemeinsamen Abnahme von #403.

Freigabe des gemeinsamen Raum-/Figurenpiloten durch Rico am 29.11.2026;
verbindliche Vorgaben im [Grafikstandard](../../../visual-standard.md).
