# Wohnung und Gegenstände · Produktionsentwurf (#180/#406)

Produktionsgrafiken auf Grundlage des freigegebenen
[Wohnzimmerkonzepts](../living-room/overhaul-pilot-v1/README.md) und
[Grafikstandards](../../visual-standard.md). Rico hat die zusammengeführte
Spielansicht, Grafikrichtung und lokalen Korrekturen abgenommen. Den Umfang der
gezielten Gegenproben und die noch ausstehende vollständige Varianten-/Geräte-
prüfung beschreibt die [QA-Übergabe](../../../docs/qa/visual-overhaul.md).

## Art Direction und Aufteilung

Die bestehenden vier Raumaufteilungen, Ziele und Kontaktflächen
bleiben grundsätzlich erhalten. Die ausdrücklich freigegebenen Anpassungen an
Tür/Regal, Sofa, Bett und Kühlschrank sind nachfolgend dokumentiert. Fenster und Möbel werden an ihre bisherigen Spielmaße
gezeichnet. Auf Ricos Wunsch werden alle vier Türen im Renderer proportional
auf 140×270 Spielpixel vergrößert, damit die Öffnung über Saras 240-Pixel-Figur
liegt. Bodenlinie und äußere Raumkante bleiben fest; die ursprünglichen
Dekorationsmaße für die Objektplatzierung bleiben erhalten. Dieselbe Türquelle
wird weiterverwendet. Das Regal über der Küchentür und der Bildplatz über der
Schlafzimmertür liegen jeweils 32 Spielpixel höher, damit sie die größere Zarge
nicht verdecken. Regalauflage und mitgetragene Gegenstände folgen gemeinsam der
neuen Höhe. Alle anderen Spielauflagen bleiben erhalten. Die dokumentierte Baseline steht im
[Prüfinventar](../../../docs/qa/visual-overhaul-inventory-v1.json).

Für die anschließend gewünschte Bodentiefe sitzt das Sofa als Ganzes 18 Spielpixel
weiter vorn/unten: Die Sitzfläche liegt 80 statt 98 Pixel über dem Laufboden,
der vordere Bildfuß 18 Pixel davor. Dadurch stehen auch die hinteren Füße auf
der Bodenfläche. Bildgröße, Proportionen und Originalgrafiken bleiben gleich;
Sitzkollision und Kratzspuren folgen gemeinsam der versetzten Sitzfläche.
Wohnzimmerteppich und Schlafzimmerläufer erhalten einen gemeinsamen visuellen
Versatz von 20 Pixeln. Ihre hintere Kante liegt dadurch 18 Pixel vor der Wandlinie.
Haarballen und Reset übernehmen denselben Versatz; die Interaktion verwendet
weiterhin den Laufboden.

Pixel und Sara zeichnen ihre Bodenposen 18 Pixel vor der Wandkante. Diese
zusätzliche Figurenprojektion bewegt keine Körper oder Möbel: Pixel gleitet beim
Springen in den unteren 64 Höhenpixeln zum unveränderten Möbelanker zurück,
Saras Heimkehr und Kontaktposen bleiben auf derselben vorderen Laufspur. Die
Schlafpose bleibt im gemeinsam nach vorn versetzten Katzenbett verankert. Türen
bleiben als Hintergrund an der Wand.

Die Schreibtisch-/Tischauflagen besitzen einen gemeinsamen visuellen Versatz von
12 Pixeln, der Hocker 8 Pixel; der größere Bürostuhl wird um seinen Sitzanker
zentriert. Gegenstände, Pixel und Beleuchtung folgen diesen sichtbaren Auflagen.
Die hinteren/vorderen Füße stammen aus neu gezeichneten v2-Mastern; beim Bett
kalibriert v4 die hinteren Beine auf die Wand-/Bodenlinie und die vorderen auf
18 Pixel davor. Beim Bücherregal verlängert nur ein unterer Quellausschnitt die
Füße; die drei Auflagen bleiben an ihren bisherigen Stellen.

Der Kühlschrank ist auf Wunsch zehn Prozent kleiner: Körper144×288 statt160×320,
bei gleicher linker Bodenposition. Die Oberseite liegt bei y=180 statt148; der
rechte Dosenplatz rückt von lokal136 auf120. Darstellung, Oberseiteninhalte,
Klettergriffe und das relative Besuchsband verwenden dieselbe Geometrie.

| Raum          | Materialien und Farben                                                                                                         | Erhaltene Identität                                                                      |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| Wohnzimmer    | Warmgrauer Putz, offwhite Altbauleisten, anthrazitfarbenes Stoffsofa, dunkles Walnussholz/Metall, Aubergine                    | Gemütlicher Berliner Altbau, Pflanzen, Bücher, persönliche Wandbilder und langer Vorhang |
| Schlafzimmer  | Dunkler Waldgrünputz, grauer Holzschrank, Walnussholz, weiche bordeauxfarbene Bettdecke, Khakitextilien, offwhite Tür/Fenster  | Niedriges Bett mit transparentem Durchgang, Schrank, Nachttisch, Katzenbett und Wäsche   |
| Küche         | Warmer heller Putz, cremefarbener Fliesenspiegel, bordeauxfarbene Fronten, Messing, Walnuss und warme braune Bodenfliesen      | Geschirr, Vorräte, Kräuter, Tischdecke, Futtersack, Napf, Kühlschrank und Abfalleimer    |
| Arbeitszimmer | Schieferblaugrauer Putz, helle Eichenplatte auf anthrazitfarbenem Metall, dunkelblauer Stuhl mit dezentem Türkis, Walnussregal | Monitor/Tastatur, Papier, Stifte, Bücher, Weltraumkatzen- und Arcadeposter               |

Möbel und Objekte sind neu gezeichnete feine Rastergrafiken. Farbe, Stoffgewebe,
Holzmaserung, Keramik, Metall und Pflanzen besitzen native kleine Details. Die
vorherigen groben PNGs werden nicht als neue hochauflösende Quellen hochskaliert.
Neutrales Materiallicht ist von der Raumbeleuchtung getrennt: keine eingemalten
Sonnenstrahlen oder festen Lampen-/Monitorlichtkegel. Vorhang, Lampe und Monitor
verwenden auch nachts dieselben Material-Master. Der Monitor enthält nur eine
zurückhaltende dunkle Bildschirmdarstellung; der Lichtschein ist eine eigene
Quelle des gemeinsamen Lichtsystems.

## Quellen, Raster und reproduzierbarer Export

`sources/` bewahrt die unveränderten Originalausgaben des integrierten Imagegen.
Die Promptdateien in diesem Verzeichnis enthalten jeweils den vollständigen
Auftrag und die genaue Referenzrolle. `*-source-v2.png` ersetzt nur die ausgewählte
Quelle; frühere Originale bleiben für die Herkunft und Korrektur nachvollziehbar.
Die [Objektauswahl](object-selected-sources-v1.json) dokumentiert die korrigierten
Familien und deren Zellreihenfolge, die zugehörige Alpha-Prüfung steht in
[object-source-inspection-v1.json](object-source-inspection-v1.json).

```sh
node tools/assets/prepare-world-overhaul.mjs --complete
```

Der [Quellkatalog](catalog-v1.json) ist die Exportvorgabe. Der Export liest nur
Repository-Eingaben, bestimmt Alpha-Inhaltsgrenzen ab 192 je Zelle und verwendet
Nearest Neighbour mit unveränderten RGB-Werten und binärem Alpha. Opaque
Materialkacheln verwenden die Zellfläche; bei Putz entfernt ein dokumentierter
Innenbeschnitt von zwei Quellpixeln die helle Atlas-Trennkante. Alpha-Grenzen zwischen
Zustandszellen werden an transparenten Trennlinien ermittelt; ausdrücklich
vermessene `sourceRegion`-Rechtecke haben Vorrang. Bücher, Papier und Wäsche
verwenden solche asymmetrischen Rechtecke, damit kein Nachbarzustand angeschnitten
wird. `sourceFraction` gewinnt kleine
Modulteile aus derselben neu gezeichneten Materialquelle. Gemeinsame Bildanker
(z. B. Sofasitz und Regalbretter) werden über dokumentierte vertikale Segmente
an die unveränderten Spielauflagen abgebildet.

`metadata-v1.json` hält pro Texturschlüssel Dateipfad, logisches Intrinsikmaß,
Quelldichte, tatsächliche PNG-Maße, gewählte Quelldatei, Quellrechteck und SHA-256
fest. Der Export schreibt außerdem statische `new URL(..., import.meta.url)`-Verweise
in `game/play/assets/world-art-data.ts`; es gibt keinen unkontrollierten Datei-Glob.
Vite bündelt diese URLs für das Spiel. Node und die Playwright-Testsammlung können
dasselbe Register lesen, ohne PNG-Dateien als JavaScript zu laden.
Alle 97 vorherigen Welttexturen besitzen eine neue Zuordnung; eine zusätzliche
Putztextur zeichnet das bisher flächig gefüllte Arbeitszimmer. Ein einzelnes
Buchdetail aus derselben neuen Bücherquelle ersetzt die bisherigen flachen
Rechteck-Buchdekorationen an Regalbrettern; gefallene Bücher verwenden das neue
Streubild. Tür, Fenster und
ein gemeinsam verwendetes Wandbild teilen physische PNG-Dateien, statt identische
Kopien zu laden. Quellbilder und ältere Referenzgrafiken gehören nicht zum
Runtime-Downloadgraphen.

## Logische Größe und Canvas-Vertrag

Die alten Wohnzimmerbilder sind teilweise in halber Spielgröße gespeichert.
Diese Familien erhalten vier neue Texturbildpunkte pro altem PNG-Pixel; die
späteren, bereits in Spielgröße gespeicherten Objektfamilien erhalten zwei.
Der ausführliche Katalog bleibt maßgeblich, nicht ein pauschaler globaler Faktor.

`preloadWorldImage` lädt genau eine neue Textur pro bisherigem Schlüssel. Nach dem
Laden setzt es die physische `TextureSource.resolution` auf die Quelldichte und
führt die unveränderten logischen Frame-Maße über `Frame.setTrim` fort. Phasers
Canvas-Renderer zeichnet `cutWidth/resolution`, während Bildanker, intrinsische
Anzeigegröße und Arcade-Körper weiter dieselben logischen Maße sehen. Erhaltene
`setDisplaySize`-Aufrufe müssen deshalb nicht auf die neue PNG-Dichte reagieren.
Repeating `TileSprite`-Materialien berücksichtigen den inversen Dichtefaktor und
einen weltfesten Musterursprung ausdrücklich; das betrifft auch Tischdecke und
modulare Regalbretter. Die Spielengine verwendet weiterhin Canvas.

## Fenster und Licht

Fensterrahmen und Fensterbank enthalten kein Himmelsbild. Die gemeinsame
224×368-Textur wird bei den bisherigen Fensterschlüsseln mit unterschiedlichen
logischen Frame-Maßen wiederverwendet. Die beiden innen gerundeten, vermessenen
Glasrechtecke im physischen Bild lauten `[38,36,148,129]` und
`[38,193,148,144]`. Außenansicht, Mond, Parallax und in den Raum fallendes Licht
verwenden genau diese Öffnungen. Alle bisherigen Weltfenster bleiben 112×184
groß. Die Originalfensterquelle besitzt 978×1608 Pixel; ihr Alpha-Inhaltsrechteck
ist `[154,156,670,1296]`.

## Zustände und native Effekte

Alle Varianten des Katalogs behalten ihre bestehenden Spiel- und Albumkennungen.
Intakt, angeknabbert, getragen, geöffnet, verschüttet, gefaltet, zerwühlt,
zerstreut, umgekippt und Bruchstücke werden aus den jeweiligen neuen
Materialfamilien gezeichnet. Kühlschranktür und geöffneter Endzustand müssen
neben dem Rahmenmaß auch dieselbe sichtbare Korpusgröße behalten.

Die vorhandene native Bewegung und begrenzte Partikeldarstellung bleibt erhalten:
Vasen, Keramik und Lampe streuen passende neue Splittertexturen; eine zerbrochene
Lampe verliert ihren Lichtschein. Sofakratzer und Vorhangrisse verwenden neu
gezeichnete Stofffasern, Pflanzen neue Biss- und Erdtexturen und der Teppich einen
neuen Haarballen. Wackeln, Drehung, Ausrollen, Bruch und Reset bleiben im
bisherigen Objektmodell. Bewusst prozedurale Linien-/Kontakthinweise werden nicht
als zusätzliche Fake-Schadensbilder ausgegeben. Diese Effekte sind beim echten
Spielablauf zusätzlich zur vollständigen PNG-Zuordnung visuell zu prüfen.

## Lokale Rückmeldung · zweite Quellenfassung

[Die vollständigen Korrekturprompts](revision-prompts-v2.json) bewahren die
Änderungsaufträge und Referenzrollen. Schlafzimmerputz ist eine eigene nahtlose
dunkelgrüne Quelle statt der vorherigen Salbeikachel. Der Schrank besitzt grauen
Lack, das Bett zusätzliche weiche Kissen und eine gefaltete Strickdecke; seine
Unterpassage bleibt transparent. Der Lieblingsball ist wieder blau. Der offene
Kühlschrank verwendet v3 mit gekippten Inhalten und Marmelade auf einer inneren
Ablage, bei demselben Korpus-/Türverhältnis wie v2. Das ist eine Materialdarstellung
im bestehenden Endbild, keine zusätzliche Lebensmittelsimulation.

Die Schlafzimmer-Vorhänge erhalten sichtbare 216px Stoffhöhe bei unveränderter
120px-Kletterfläche. Optionales `artHeight` trennt diese Grafikvorgabe von den
Kletterregeln; Risse sitzen weiterhin am tatsächlichen Kontakt und verwenden die
visuellen Stoffgrenzen. Der neue Khakimaster besitzt eine eigene passende Risszelle.
Die weißen Außenfassungen um Schlafzimmertür und -fenster werden mit sechs Pixeln
Breite an den tatsächlichen Bildrechtecken ausgerichtet. `decoration-layout.ts`
verwendet dafür dieselbe Geometrie wie die vergrößerte Türdarstellung; die
Fensterbank erhält eine breitere untere Leiste. Katzenbett, Ziel und Bett-Unterpassage bleiben
an ihren bisherigen Spielankern.

Die neuen perspektivischen Quellen für Tisch, Schreibtisch, Hocker und Stuhl sind
mit [vollständigen Prompts](furniture-perspective-prompts-v2.md) und
[getrennten Materialankern](furniture-perspective-anchors-v2.md) dokumentiert.
Beim Stuhl bildet der Export die Sitzauflage der Quelle bei 0,54 auf das bestehende
logische Sitzmaß 88/156 ab. Physische Auflagehöhen bleiben erhalten; die gemeinsame
Raumdarstellung ordnet Vorderfüße und Gegenstände entsprechend ihrer Tiefe ein.

Frühere Bettentwürfe bleiben im Quellenarchiv; aktuell gilt die unten dokumentierte
Fassung v4 mit Kopf- und Fußteil.

## Lose Gegenstände auf sichtbaren Auflagen

Bücher, Kippbehälter und Wäsche behalten ihre bisherigen logischen
Containerkoordinaten. `projectChildren` verschiebt ausschließlich die gemeinsame
Grafikebene entsprechend der sichtbaren Auflage; intakte, fallende und zerstreute
Zustandsbilder bleiben dadurch zusammen. Die Projektion berücksichtigt auch die
Drehung des Wäschecontainers. Lesbare `visualY`-Werte ergänzen die unveränderten
`y`- und Körperwerte zur Sichtprüfung.

Pflanze und Erde erhalten getrennte Bildebenen: Die Pflanze verwendet die
logische aktuelle Auflage des PlantSupport-Modells, die Erde ihren eigenen
logischen Bodenanker. Die Kollisionsgrenzen der gedrehten Pflanze ziehen genau
den bereits angewendeten grafischen Versatz wieder ab. Damit bleiben auch
Auflagenverlust, Kippen und bewegte Fallbilder im bisherigen physischen Modell.
`soilVisualY` dokumentiert zusätzlich den tatsächlichen sichtbaren Erdanker.

## Bett mit Kopf- und Fußteil (v4)

Die ausgewählte Bettfassung v4 ergänzt ein deutliches gepolstertes Walnusskopfteil
links, ein kleines Fußteil rechts und einen weichen Bordeaux-Unterbau. Die v3-Quelle
bleibt als vorheriger Konstruktionsschritt erhalten. Beim v4-Master 1448×1086 lautet
der Alphabeschnitt `[27,42,1392,959]`. Die mittlere Bettoberfläche liegt um Quell-y320
(weiche Duvetkante je x zwischen315 und335), die Unterrahmenkante bei y740, hintere
Sohlen bei y924, vordere bei y1000. Der Export verankert diese Quellpunkte relativ
zum Inhaltsintervall42…1000 auf52/198,104/198,180/198 und1. Damit gehören
Kopfteiloberkante, Spielfläche, Unterrahmen und beide Sohlenebenen zur vorgesehenen
visuellen Spanne288…486 mit Zwischenankern340,392 und468. Die gesamte zentrale
Unterpassage bleibt transparent. Physikkörper und Katzenbett-Ziel bleiben davon
unberührt.

## Zwei Fenster im Arbeitszimmer

Das bestehende Zielfenster bleibt bei `(210,38,112,184)`, ein zweites Fenster steht
bei `(690,38,112,184)` zwischen Schreibtisch und Tür. Die beiden Posterplätze
beginnen bei x=386 und x=538 (jeweils y=40), damit die Glasflächen frei bleiben. Die bisherige Holzauflage mit dem
Fensterziel und die Sprungroute behalten ihre Anker.
Beide Fenster verwenden denselben Fenster-Master und eine gemeinsame Außenansicht.
Die Glasmasken, Lichtstrahlen und Parallax folgen den beiden Öffnungen; der Mond
hat einen gemeinsamen Weltanker und erscheint nicht als doppelte Himmelskörper.

## Aktuell ausgewählt: Bett v5 und feine Kühlschrankkanten

[Die vollständigen Aufträge](bed-fridge-prompts-v3.json) halten die letzte lokale
Korrektur fest. Bett-v5 zeigt die Bettseite frontal mit schmalem geradem Fußteil,
weichem Bordeauxunterbau und vier kürzeren Beinen. Der Master1573×1000 besitzt
Alpha-Inhalt `[36,68,1490,841]`; die mittlere Duvetfläche liegt um y336,
Unterrahmen y710, hintere Sohlen y848 und vordere y908. Der Export bildet diese
Punkte relativ zum Inhaltsintervall68…908 auf52/168,98/168,150/168 und1 ab.
Für die abgestimmte visuelle Spanne318…486 entspricht das Matratze370,
Unterrahmen416, hinteren Füßen468 und vorderen486. Die große mittlere Passage
bleibt transparent; die zugehörige neue physische Bettauflage wird separat im
Raumcontent festgelegt. Frühere Bettanker beschreiben nur archivierte Fassungen.

Alle drei Kühlschrankzustände verwenden neue eigenständige Master mit feiner
materialfarbener Kontur statt des dicken dunkelbraunen Randes. Cremeemaille,
Bordeauxstreifen, Messinggriff und die sichtbaren chaotischen Inhalte bleiben
erhalten. Geschlossen/angelehnt behalten160×320, offen208×320 logische Pixel.
Der offene Korpus belegt ungefähr653/847 der Alphabreite und damit etwa321
physische Exportpixel gegenüber320 beim geschlossenen Zustand. Die physischen
Raummaße werden unabhängig davon proportional gesetzt; die Texturkontrakte
bleiben unverändert. Die beiden im Bildwerkzeug benutzten vorherigen Export-
Referenzen sind als `fridge-*-reference-v1.png` unverändert mit archiviert.

## Kontaktanker nach dem Umkippen

Die sichtbare Auflage folgt dem Hauptkörper statt dem untersten verstreuten Teil.
`game/play/assets/spill-contact.ts` hält die vermessenen zusätzlichen Bildversätze:
Keksdose5, Stiftebecher4, Mülleimer3 und Wäschekorb6 logische Pixel. Bücher,
Papier, lose Wäsche, Futtersack und reine Scherben benötigen keinen Zusatz.
Diese Werte ergänzen die gemeinsame sichtbare Boden-/Möbelauflage und verändern
keine logischen Fallziele oder Physikkörper.

Für Pflanzen gilt weiterhin die Pose −80° um Origin(0.5,1), logisch40×60. Der
Materialkontakt des Topfs wird unabhängig von vorgelagerten Blättern vermessen.
Die zusätzlichen Y-Werte intakt/angeknabbert sind Katzengras9.09/5.33,
Basilikum10.42/9.26, Petersilie10.74/10.74, Minze9.35/9.67 und
Grünlilie12.19/10.89. Referenzkontaktpixel in den2×-Exporten (intakt/angeknabbert):
Katzengras(22,109)/(14,107), Basilikum(21,88)/(19,90), Petersilie(22,90)beide,
Minze(19,89)/(20,91), Grünlilie(29,113)/(26,111). Mit
x=Quell-x/2−20, y=Quell-y/2−60 lautet die Korrektur
17−(x×sin(−80°)+y×cos(−80°)). Die bestehende logische Pose y=Auflage−17 bleibt
unverändert; nur die Grafikebene erhält den Zusatz. Angeknabberte und intakte
Töpfe können in den ausgewählten Quellen leicht unterschiedliche Konturen haben.

## Freigegebene Konturglättung im Spiel

Die Export-PNGs behalten unveränderte binäre Alpha-/Maßverträge. Im Spiel glättet
`contour-smoothing.ts` die Konturen einmalig zusammen mit den Figuren. Die
[Renderingstrategie](../../rendering-strategy.md#freigegebene-konturglättung)
beschreibt die25/50/75%-Abdeckung, Atlasgrenzen, Cache und DEV-Vergleich.

## Vorhangrisse ohne Stoffpatch

Beide Riss-Texturen verwenden `sources/curtain-tears-overlay-source-v2.png`:
nur dunkle Einschnitte mit einzelnen neutralen Fransen auf transparentem Grund,
keine farbigen Stoffstücke. [Prompt und Referenzrollen](sources/curtain-tears-overlay-prompt-v2.md)
sind erhalten; der vorhandene Katalogexport erzeugt beide benötigten Rastermaße.
Risse werden nur innerhalb der sichtbaren Stoffinnenfläche verteilt und folgen
dem Vorhang auch beim kurzen Ausweichen nach Fremdtreffern.

## Längere Liegefläche und niedrigere Beine · 29.11.2026

Der v5-Master bleibt die Materialreferenz. Der Raum verwendet nun eine 300 Pixel
lange Auflage ab x=344, y=386. Die Bildprojektion beginnt 44 Pixel darüber und
endet weiterhin an der vorderen Bodenebene y=486: längere Liegefläche, niedrigere
Beine, unveränderter Fußkontakt. Unter der physischen Auflage bleiben 60 Pixel
für Pixels 52 Pixel hohen Körper. Die historischen v5-Anker oben beschreiben
die frühere Raumdarstellung. Die Größenprobe mit liegender Sara ist ein separater
Entwurf und keine Aufnahme aus dem Spiel.
