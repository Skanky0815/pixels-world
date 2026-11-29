# Produktionsgrafiken, Rendering und gemeinsame Master-Assets

Grundlage ist der [freigegebene Grafikstandard](visual-standard.md) aus #403.
Die von Rico lokal abgenommene Grafikproduktion #405–#407 verwendet die neuen
Figuren, Raum-/Objektgrafiken und UI-Master standardmäßig in der echten Spielszene.
Der gezielte Prüfstand und verbleibende Release-Prüfungen zu #409 sind in
[der QA-Übergabe](../docs/qa/visual-overhaul.md) dokumentiert. #404/#408 haben zuvor die
Darstellungsgrenze und responsive Strategie mit PR #430 vorbereitet.

## Produktion und Entwicklungsansicht

`/play.html` lädt das gemeinsame Produktionsprofil. `art=overhaul` schaltet im
Entwicklungsserver lediglich die Leiste „Grafik & Licht“ hinzu; der Parameter
ist keine Voraussetzung mehr für neue Grafiken. Der positive
`import.meta.env.DEV`-Import hält diese Bedienung und Vergleichsparameter aus dem
Produktionsbuild heraus. Ohne Entwicklungsleiste folgt die Tageszeit dem aktiven
Rundentimer von Mittag bis Nacht.
Die Produktionsprüfung kontrolliert echtes Zeichnen der neuen Figuren sowie das
Fehlen von DEV-Seiten, Lichtreglern und E2E-Beobachtern.

Für lokale Abnahmen kann der Server mit
`npm run dev -- --mode e2e --port 5404 --strictPort` laufen. In dieser ausdrücklich
instrumentierten Testkonfiguration ermöglicht `&round-profile=fast` eine kurze
8–10-Sekunden-Runde für Heimkehr und Dialog. Normale DEV-Prüfungen auf Port 4176
bleiben ohne E2E-Beobachter; die instrumentierte Renderingprüfung nutzt Port 4179.
Die normalen Produktionszeiten und Spielzustände werden dadurch nicht ersetzt.

### Freigegebene Konturglättung

Rico hat die geglättete Kontur an Saras Beinen lokal abgenommen und für Pixel,
Sara und alle freigestellten Weltobjekte freigegeben. Der gemeinsame Adapter
`game/play/assets/contour-smoothing.ts` leitet beim ersten Laden einmalig
Canvastexturen aus allen acht Figurenatlanten und den geladenen Welttexturen ab.
`contour-pixels.ts` berechnet die freigegebene5×5-Abdeckung in25/50/75%-Stufen
beiderseits der Silhouette. Dadurch werden auch hervorstehende harte Randpixel
abgeschwächt. Innenfarben bleiben scharf; nur neue transparente Randpixel erhalten
eine gewichtete Nachbarfarbe. Vollständig deckende Texturen bleiben unverändert.
Zellränder werden repliziert, damit weder Atlasnachbarfarben noch Nähte zwischen
wiederholten Texturkacheln entstehen.

Original-PNGs und reproduzierbare Exporte behalten binäres Alpha; die Glättung
verändert nur die gemeinsame Canvas-Darstellung. Texturauflösung, Frames,
logische Spielmaße, Sohlenanker und Körper bleiben erhalten. Die Alpha-Abdeckung wird als zwei separierbare
Faltungen berechnet; RGB wird
nur für neu ergänzte Randpixel abgetastet. Das Ergebnis bleibt bitgleich zum
freigegebenen5×5-Filter, vermeidet aber dessen wiederholte RGB-Arbeit im Inneren.
Die Ableitungen werden texturweise über Szenenneustarts geteilt; während einer Animation findet
keine weitere Filterung statt. Im Produktionscache ersetzt das Canvasbild das
geladene Bild; eine zweite Originalreferenz hält ausschließlich DEV für den
Vergleich fest. Die Größenbudgets der Master-PNGs sind deshalb weiterhin gültig,
belegen aber keine Messung des gesamten Browser-/Canvas-Speichers.

Die DEV-Leiste bietet „Konturen glätten · Figuren & Objekte“ als An/Aus-Vergleich.
Mit `edges=sara-legs` zeigt sie zusätzlich zwei vergrößerte Ausschnitte derselben
Sara-Pose: Original und geglättete Kontur. Die gesamte freigegebene Glättung gilt
auch dort bereits für Figuren und Objekte. Der verworfene reine25%-Außensaum
und der räumlich begrenzte Beinfilter sind nicht mehr aktive Darstellungsmodi.

## Figuren und Darstellungsgrenze

Textur, Frame, Origin und sichtbarer Maßstab bleiben von Pixels Physikkörper
getrennt. Eine leere Canvas-Textur erhält den bisherigen 32×32-Framevertrag;
Körpermaß 52×52, Spawn, Offsets, Geschwindigkeiten, Sprünge und Kontakte bleiben
unverändert. Alte Pixel-/Sara-/Charme-/Abschlussbilder werden vom Spiel nicht
mehr vorgeladen. Historische Quellen und explizite DEV-Referenzen sind keine
zweite Produktionsvariante.

Die vier freigegebenen Pixel-Sheets und Saras freigegebene Idle-/Laufbilder werden
verlustfrei weiterverwendet. Semantische Aktionsnamen und aktive Spielzeit wählen
Pixels tatsächliche Lauf-, Kletter-, Kratz-, Knabber-, Würge-, Fress- und
Charmeclips. Ruhige Darstellungen bei reduzierter Bewegung verwenden die
repräsentative Endpose, nicht den Anfang eines Hinlegeübergangs.

Sara bleibt bewusst 240 Spielpixel sichtbar hoch. Ihre zwölf neuen Reaktions-
und sechzehn Kontakt-/Aufrichtposen stehen unter
[Produktionsposen](sara/production-v1/README.md). Ein Atlaswechsel setzt Textur,
Origin und Maßstab gemeinsam; die Sohlen bleiben fest. Ergebnisart, Annäherung
und Ablauf folgen dem bestehenden Modell. Der sichtbare Kopfkontakt ist am
neuen Handanker auf Abstand 70 kalibriert, Bauchkontakt behält 53; das verändert
keinen Physikkörper. Die Kamera reserviert Saras größere Silhouette und hält
Figur und Dialog auch in schmalen Ansichten auseinander. Im Hochformat und bei
quadratischen Ansichten hält der Folgepunkt die vollständigen Figurenframes
oberhalb der gemessenen Banner-/Bedienreserve. Der stehende Folgepunkt wird auf
ganze Weltpixel gerundet, damit numerische Physikreste keine Kamerasprünge auslösen.

## Weltgrafiken und intrinsische Maße

Die [Wohnungs-/Objektfamilie](environment/overhaul-v1/README.md) enthält eine
explizite Zuordnung für alle bisherigen 97 Texturschlüssel, einen zusätzlichen Arbeitszimmer-Putz und ein
Regal-Buchdetail. Gemeinsame Türen, Fenster und Wandbilder teilen Dateien.
Die neuen hochauflösenden PNGs behalten über `TextureSource.resolution` und
logische `Frame.setTrim`-Maße dieselben Intrinsikmaße. Damit bleiben bestehende
Bildanker, `setDisplaySize` und daraus gebildete Körper unverändert.
`TileSprite` berücksichtigt die inverse Quelldichte gesondert.

Die Raumaufteilungen, Auflagen, Objektvarianten und Zielanker stehen als
unveränderte Baseline im [Prüfinventar](../docs/qa/visual-overhaul-inventory-v1.json).
Der neue Lauf-/Sprungzustand wird zusätzlich mit einer echten Messung des
Vorherstands verglichen. Ricos anschließende Größenkorrektur der Türen ist eine
ausdrückliche Layoutanpassung: 140×270 Spielpixel, Küchen-Türregal und
Schlafzimmer-Türbild jeweils 32 Pixel höher. Die
[Wohnungsanleitung](environment/overhaul-v1/README.md) dokumentiert diese Ausnahme;
das höhere Küchenregal bleibt über die bestehende Sprungroute erreichbar.
Die folgende Tiefenkorrektur versetzt außerdem das komplette Sofa samt Sitzfläche
18 Pixel nach vorn/unten, ohne das Bild zu strecken. Sitzhöhe ist 80 statt 98 Pixel,
der vordere Fuß steht 18 Pixel vor der Wandlinie. Beide Teppiche zeichnen mit
20 Pixeln Versatz und führen ihren Fleck beim Reset mit. Die
gezielte Geometrieprüfung hält diese beabsichtigten Ausnahmen getrennt von der
unveränderten historischen Baseline fest.

Die Figuren teilen eine visuelle Laufspur 18 Pixel vor der Wand-/Bodenkante.
`floor-projection.ts` bildet den Bodenanteil; `object-projection.ts` ergänzt
gemeinsame sichtbare Möbelauflagen: Schreibtisch/Tisch 12 Pixel, Hocker 8 Pixel,
größerer Bürostuhl gemäß seinem festen Sitzanker. Figuren und Gegenstände
verwenden denselben Auflageversatz. Weiche Übergänge erhalten fallende Bilder
und Sprünge ohne Versatzsprung. Logische Roots, Physikkörper und Interaktionen
behalten ihre eigenen Koordinaten; projiziert werden körperlose Bildschichten.
Bruchobjekte erhalten ein separates sichtbares Bild neben ihrem unsichtbar
gezeichneten Arcade-Körper. Pflanzen-Kollisionsgrenzen rechnen den tatsächlich
angewendeten Bildversatz wieder heraus. Scherben, Erde, verstreute Inhalte und
Tischdeckenhaufen folgen ihrer jeweiligen Auflage. Die semantischen Endbildanker in
`spill-contact.ts` unterscheiden Hauptkörper und vorgelagerte Streuteile:
Dose5, Stiftebecher4, Mülleimer3 und Wäschekorb6 Pixel zusätzlicher Bildversatz;
Bücher, Papier, lose Wäsche, Futtersack und reine Scherben bleiben bei0.
Gekippte Pflanzen verwenden den vermessenen Topfkontakt der jeweiligen Quelle
bei −80°; Blätter dürfen vor der Auflage liegen. Wandbilder und echte Regaltrümmer
erhalten denselben gleitenden Bodenversatz wie die Figuren. Logische Auflagen,
Fallziele und Kollisionsgrenzen bleiben unverändert.
Saras Stand-, Lauf-, Reaktions- und Kontaktposen folgen derselben vorderen Spur.
Die Dialogkamera und ihre Hochformatreserve richten sich nach der sichtbaren
Fußhöhe, damit Sara auch im schmalen Querformat vollständig im Bild bleibt.
Katzenbett und Pixels Schlafpose rücken gemeinsam auf dieselbe Bodenebene.
Der Monitor verwendet getrennte Stand-/Tastaturframes aus derselben Textur;
beide liegen über der Tischplatte. Seine Lichtquelle folgt der sichtbaren
Bildschirmfläche, Lampenlicht den projizierten Lampenkoordinaten.

Die gewünschte kleinere Kühlschrankgröße ist eine weitere explizite physische
Ausnahme: `(608,148,160,320)` wird zu `(608,180,144,288)`. Oberseitengegenstände,
Klettergriffe und Bildzustände folgen gemeinsam; das Fangband bleibt relativ
zur Körperhöhe. Der obere Dosenplatz liegt bei lokal x=120 statt 136.
Für die kürzeren Bettbeine sinkt die ausdrücklich angepasste Matratzenauflage
von y=340 auf y=370; Kopfteil, Unterrahmen und Sohlen liegen bei318/416/468/486.
Die verbleibende Unterpassage beträgt76 logische Pixel, der nächste Sprung
zur unteren Wandablage100 Pixel. Das Katzenbett bleibt am Boden.
Die schwebenden Aktionshinweise an Kühlschrank und Tischdecke entfallen;
Zugwarnung und Kühlschrankzustände bleiben im Spielmodell erhalten.
Neue Figuren-/Ball-Bildreferenzen folgen nach Ricos abschließender Sichtabnahme; die
bisherigen strikten Referenztests werden dafür nicht gelockert.

## Responsive Strategie und Budget

Desktop, Tablet und Mobile verwenden dieselben Master-Assets. Separate
Mobile-Kopien sind für diesen Stand nicht nötig. Nearest Neighbor, erhaltene
RGB-Werte, feste Quellenanker und binäres Alpha erhalten die native Detailarbeit.
Saras zwölf Idle-/Laufframes bleiben verlustfrei in 1536×1728 gepackt; zusätzliche
Kontaktbilder sind in kleine Atlanten aufgeteilt. Keine Figurenachse überschreitet
2048 Pixel. Welttexturen behalten individuelle Quelldichten statt eines globalen
Vergrößerungsfaktors.

| Bereich                   | Vertrag                                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------------------- |
| Acht Figurenatlanten      | höchstens 4 MiB PNG und 40 MiB reine RGBA-Bildflächen; aktuell rund 3,58 MiB PNG / 35,79 MiB RGBA |
| Weltmaster                | höchstens 10 MiB PNG und 32 MiB reine RGBA-Bildflächen; alle 99 Schlüssel vollständig zugeordnet  |
| Lichtmaske 960×540        | zusätzlich 1,98 MiB je RGBA-Bildfläche                                                            |
| Leerer Physiktreiber      | zusätzlich 0,10 MiB                                                                               |
| Gemeinsames Außenpanorama | zusätzlich 0,375 MiB                                                                              |

Dies sind Bildflächen-/Dateibudgets, keine Messung des gesamten Browser- oder
GPU-Speichers. Decoder, Canvas-Backing-Stores, Kopien, UI-Bilder und aktive
Raumgrafiken benötigen weiteren Speicher. Die ursprüngliche 20-MiB-Grenze des
fünfteiligen #404-Piloten bleibt als historische Pilotprüfung erhalten; die
zusätzlichen Sara-Posen haben einen ausdrücklich getrennten Produktionsvertrag.
Echte mobile Hardware-, Ladezeit- und Installationsprüfungen bleiben vor dem
Release erforderlich; Browseremulation ersetzt sie nicht.

## Licht, Fenster und Außenansicht

Das Arbeitszimmer besitzt zwei Fenster; das zweite steht zwischen Schreibtisch und Tür.
Ihre Glasmasken und Lichtstrahlen werden
aus beiden Dekorationen erzeugt; die Außenbilder teilen sich Panorama- und
Mondanker. Die bisherige Zielfensterauflage bleibt bestehen. Weiße Außenleisten
im Schlafzimmer folgen über `decoration-layout.ts` den tatsächlichen Tür-/Fenstermaßen.

Neutrale Material-Master enthalten keine eingemalten Sonnenstrahlen. Fensterlicht,
warmer Lampenschein und kühler Monitorschein liegen in einer gemeinsamen
Canvas-Multiplikationsmaske über der Welt. Lampen folgen ihrem echten Objekt
inklusive Drehung und erlöschen nach Bruch. Dialog, Minispiel, Ergebnis und
Bedienelemente liegen außerhalb der Weltbeleuchtung.

Im normalen Spiel folgt die Tageszeit dem tatsächlichen Rundentimer: Mittag bei
Rundenstart, Nachmittag und Dämmerung unterwegs, Nacht bei Saras Heimkehr. Pause,
verlorener Fokus und inaktive Spielzeit halten auch die Tageszeit an; Neustart
setzt sie auf Mittag zurück. Nach einem vorzeitigen Hauptziel blendet der verbleibende
Tagesrest während der Zielanimation innerhalb höchstens einer aktiven Sekunde in
die Nacht über. Wertung und Heimkehrzeit ändern sich dadurch nicht. Die Lichtmaske
wird für Zeitfortschritt in0,01-Tagesstufen statt jeden Frame neu gezeichnet.

Die Entwicklungsleiste hat standardmäßig „Rundentimer · Mittag → Nacht“ und
vergleicht auf Wunsch Tag, späten Nachmittag, Dämmerung und Mondnacht
samt stufenlosen Zwischenstufen. Der Mond blendet sich zur Nacht ein. Der Schalter
„Fensterlicht“ steuert den Schein im Zimmer, nicht die Himmelsfarbe draußen.
Rahmen und Fensterbank sind lichtneutrale eigene Grafiken mit vermessenen
Glasöffnungen; in diese Öffnungen sind Außenansicht und Mond maskiert. Alle Fenster
der gemeinsamen Wand werfen Licht aus derselben Richtung nach rechts in den Raum.
Der Winkel ändert sich für beide gemeinsam mit der Tageszeit.

Ein kleiner begrenzter Anteil der Kamerafahrt verschiebt nur das gemeinsame
Außenpanorama und den Mond. Fensterrahmen und Lichtanker bleiben fest;
„Fenstertiefe“ und reduzierte Bewegung lassen die Außenansicht ruhig. Der
Canvas-Renderer erhält seine Außenfarbe über eine maskierte Multiplikationsebene,
nicht über das dort wirkungslose `Image.setTint`.

Dynamische Schlagschatten, Normalmaps, Möbelokklusion und automatisch fortschreitende
Tageszeit gehören weiterhin nicht zu diesem Vertrag. Tagesablauf/Wetter bleibt
#138. Separate Emissionsflächen und statische Kontaktschatten sind bei weiteren
Asset-Erweiterungen ebenfalls von den Materialgrafiken getrennt zu führen.

## Prüfung und Abnahme

Der [Prüfplan](../docs/qa/visual-overhaul.md) führt Zustände, Räume, Figuren,
Bedienflächen und Geräteklassen zusammen. Die gezielten Tests verwenden echte
Eingaben und unveränderliche Beobachtung, prüfen Geometrie gegen den Vorherstand,
Clipabdeckung, Alpha, Quellenhashes, Exportdeterminismus, Bildbudgets sowie
Produktions-/DEV-Trennung. Neue Screenshotreferenzen werden erst nach tatsächlicher
Sichtprüfung übernommen. Landing-/Album-/Bannerbilder entstehen aus dem echten
integrierten Spiel; Figuren und Raumteile werden nicht nachträglich hineingemalt.
