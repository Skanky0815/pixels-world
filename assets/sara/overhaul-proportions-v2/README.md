# Sara · früher freigegebene Proportionen

Historische Identitäts- und Größenreferenz. Die aktuelle einheitliche
[Neuproduktion](../unified-v1/README.md) ersetzt diese Laufzeitgrafiken.

Standentwurf für den gemeinsamen Grafikpiloten, nach dem Größenvergleich mit
Pixel auf Kniehöhe: relativ kleinerer Kopf und längere Beine, erhaltene Brille,
blonder Pferdeschwanz mit dunklem Ansatz, zwei Strähnen, Hoodie und schwarze Boots.
Die Silhouette wurde gemeinsam abgenommen; Idle und Laufen dienen jetzt als
Animationspilot für diese Proportionen.

`sources/sara-standing-source-v1.png` ist das unveränderte Imagegen-Original.
Die [vollständigen Prompts und Referenzrollen](generation-prompts.md) sind erhalten.
`node tools/assets/prepare-sara-proportions.mjs` exportiert reproduzierbar eine
384×576-Zelle, sichtbare Höhe 480, Sohlenzeile 539, Origin (0,5; 540/576).
Ein Maßstab, ein aus den Stiefeln ermittelter horizontaler Anker, Nearest Neighbor,
binäres Alpha ab 192, erhaltene RGB-Werte. Die Messwerte stehen in `metadata-v1.json`.

Im Raum gilt Faktor 0,5: Sara bleibt 240 Spielpixel hoch, Pixel unverändert 60.
Direktaufruf: `/overhaul-pilot.html?proportions=redesign#room-pilot`;
Szene „Zusammen im Wohnzimmer“ zeigt jetzt das neue Idle; „Laufprobe“
die acht Laufposen mit Bewegung durch den Raum. Die zusätzliche Figurenkarte
„Sara“ vergleicht den freigegebenen Stand links mit Idle oder
Laufen rechts und bietet Spiegelung, Pause und Einzelschritt.

`sources/sara-idle-walk-source-v1.png` bleibt als unveränderte Imagegen-Quelle
erhalten. `node tools/assets/prepare-sara-proportions-animation.mjs` erzeugt
`sara-idle-walk-v1.png` (4×3 Zellen à 384×576) und `animation-metadata-v1.json`.
Die Quelle bleibt unverändert 3×4; das Exportlayout hält beide Atlasachsen unter
2048 Pixeln. Sämtliche zwölf Frame-Bilddaten bleiben beim Umpacken identisch.
Ein einziger aus Idle bestimmter Maßstab gilt für alle zwölf Posen. Die Mitte des
Hoodie-Rumpfs (45–52 % unter dem Kopf) ist der horizontale Anker; wandernde Stiefel
und Pferdeschwanz zentrieren den Körper nicht neu. Jede Pose erhält dieselbe
Sohlenzeile 539, Nearest Neighbor und binäres Alpha ab 192. Vier Idle-Posen bilden
Atmung/Blinzeln bei 4 FPS, acht Laufposen den vollständigen Zyklus bei 8 FPS.
Die Quelldetails sind bei 240 Spielpixeln sichtbar; der Export erfindet keine
zusätzlichen Bilddetails. Der Pilot ersetzt keine Produktionsanimationen.
Hocke, Streicheln und Reaktionen werden nach dem Rendering-Piloten #404 neu
erstellt. Die überholten kleineren Pilotstände sind entfernt.

Rico hat Stand, gemeinsame Raum-/Dialogansicht sowie Idle und Laufen am
29.11.2026 freigegeben. Maßgeblich ist der [Grafikstandard](../../visual-standard.md).
