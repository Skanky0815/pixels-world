# Abnahme der Grafikproduktion (#405–#409)

Die Grundlage ist der [freigegebene Grafikstandard](../../assets/visual-standard.md).
Das [maschinenlesbare Baselineinventar](visual-overhaul-inventory-v1.json) hält den
Spielvertrag vor der Produktionsumstellung fest: 97 verschiedene Raum-/Objekt-
PNG-Schlüssel in 23 Familien, 35 Objektvarianten sowie die vier fertigen Räume.
Die dortigen PNG-Maße sind **Bildmaße**, nicht pauschal Spielmaße. Beispielsweise
wird das alte 56×92-Fenster im Spiel auf 112×184 gezeichnet. Die Baseline bleibt
unverändert, damit neue Kunst keine stillschweigende Geometrieänderung legitimiert.
`productionReplacement: null` und `visualReview: pending` bedeuten ausdrücklich,
dass das Inventar selbst noch keine fertiggestellte Produktion oder Abnahme belegt.

Die anschließende Türkorrektur ist eine bewusst begrenzte Ausnahme: Türbilder
werden am Boden und an der äußeren Wandkante verankert mit Faktor 1,25 gezeichnet
(140×270 statt 112×216), damit Saras 240-Pixel-Standfigur hineinpasst. Spawn,
Boden und Figurenkörper bleiben unverändert. Das Küchenregal über der Tür steigt
samt Auflage und Inhalt von y=202 auf y=170; für diese Türkorrektur ist nur diese
Plattformhöhe in der Geometrie-Gegenprobe ausdrücklich ausgenommen. Der Bildslot über der
Schlafzimmertür steigt von y=96 auf y=64. Die alte doppelte Türumrandung entfällt;
die gewünschten weißen Außenleisten für Tür und Fenster werden inzwischen aus
denselben tatsächlichen Bildbounds berechnet: 6 Pixel an Seiten/oberer Kante,
eine breitere Fensterbank und keine Querleiste am Türboden.
Die ursprüngliche Baseline wird auch für diese dokumentierten Änderungen nicht
umgeschrieben.

Die gewünschte Bodentiefe ergänzt eine zweite benannte Geometrieausnahme:
`cozy-couch` und `worn-couch` verwenden `seatRise: 80` statt 98. Ihre Sitzfläche
liegt damit bei y=388 statt 370. Das unverzerrte 272×158-Sofabild verschiebt sich
um 18 Pixel nach unten, die hinteren Füße erreichen die Bodenkante und die vorderen
stehen perspektivisch davor. Auflage und Kratzspuren folgen derselben Sitzhöhe.
Beide Teppichbilder liegen 20 Pixel vor ihrem unveränderten Interaktionsbereich;
der Haarballen folgt dem sichtbaren Teppich auch nach Reset. Figurenkörper,
Spawn, freier Sprung und alle übrigen Kataloggeometrien bleiben fest.

Die aktuelle vordere Laufebene betrifft ausschließlich die Darstellung: Auf dem
Boden stehen Pixels und Saras sichtbare Sohlen bei y=486, während Pixels Körper
weiter bei y=468 endet. In den unteren 64 Pixeln von Sprung-/Kletterbewegungen
wechselt die Darstellung stetig zwischen Körper- und Fußebene. Die allgemeine
Objektprojektion erweitert das auf lose Gegenstände samt Fall-/Endzuständen:
Modellroots und Arcade-Körper bleiben logisch, nur Grafikebenen werden versetzt.
Auflagen besitzen gemeinsame sichtbare Deckebenen: Tisch/Schreibtisch +12,
Hocker +8, Arbeitsstuhl +10,4 und Kühlschrankoberseite +18. Pixel und dortige
Gegenstände folgen derselben Ebene. Sofa bleibt y=388; Hocker besitzt weiterhin
den Körperkontakt y=398 bei sichtbarer Auflage y=406. Katzenbett und Pixels
Ruhepose folgen inzwischen gemeinsam der vorderen Fußebene y=486.
Auch die Kamera richtet ihre sichtbare Figurenreserve nun an y=486 aus;
der physische Boden und die eingefrorenen Bewegungsmessungen bleiben unverändert.

**Aktueller Referenzstatus:** Rico hat die Konturglättung und die globale
Produktionsumstellung lokal freigegeben und den PR beauftragt. Die beiden
betroffenen Figurenreferenzen wurden danach für Darwin und offizielles
Linux/amd64 erneuert: vordere Fußebene, blauer Ball, Nacht bei Saras Heimkehr
und die freigegebenen weichen Konturen. Vorher-/Nachher-/Diffbilder wurden
angesehen; beide Plattformen bestehen anschließend den normalen Vergleich
mit null erlaubten Abweichungspixeln. Ältere Prüfabschnitte unten dokumentieren
die einzelnen vorherigen Layoutstände und keine noch offene Referenzfreigabe.

Eine weitere ausdrücklich benannte Geometrieänderung betrifft nur den festen
Küchenkühlschrank: (608,148,160,320) wird zu (608,180,144,288), der rechte
Dosen-Slot wandert von x=136 auf x=120. Quellen-PNG-Maße bleiben davon getrennt.
Die alte Baseline bleibt unverändert; die Gegenprobe erlaubt exakt diese neuen
Bounds und prüft den Slot gesondert. Die echte Sprungroute nutzt die kleinere
Auflage und hält vor dem Sprung über die Dose Abstand. Längere Khaki-Vorhänge
zeichnen 216 Pixel Stoff. Nach Ricos Sprungprüfung umfasst auch der logische
Kletterbereich jetzt die gesamten 216 statt früher 120 Pixel; Pixel erreicht den
sichtbaren Stoff aus dem Sprung. Die Baseline bleibt unverändert. Risse bleiben
an den realen Kontakten und Release-Bounds erhalten.

Das aktuelle Bett besitzt ein hohes Kopfteil links, ein niedriges Fußteil rechts,
einen gepolsterten Unterbau und vier perspektivische Beine. Sein sichtbares
Rechteck liegt bei y=318 bis 486; Matratze y=370, Unterbau-Unterkante y=416,
hintere Sohlen y=468 und vordere y=486 sind aus der Quelle kalibriert. Die
physische Bettauflage liegt nun ausdrücklich bei y=370 statt y=340; diese einzelne
gewünschte Geometrieänderung ist neben dem Kühlschrank als benannte Ausnahme
gegen die unveränderte historische Baseline geprüft. Der freie Unterpass bleibt erhalten.
Das zweite Studyfenster ist rein dekorativ bei (690,38,112,184); das erste
Fenster samt Zielauflage bleibt an seinem bisherigen Ort. Die beiden Poster
liegen bei x=386 und x=538, jeweils y=40, ohne eines der Fenster zu überdecken.
Beide Öffnungen verwenden gemeinsame Panoramakoordinaten und dieselbe Mondposition
mit getrennten Glasmasken; dadurch erscheinen keine duplizierten Monde/Bäume.

## Figuren: benötigte Abläufe

| Figur | Pflichtumfang                                                                      | Gegenprobe                                                                                                             |
| ----- | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Pixel | Idle/Blinzeln, Laufen, Sprung/Schweben/Fallen/Landen, Klettern, Rutschen           | Physikkörper 52×52, unveränderte Sprungbahn, Sohlenanker; rechte Vorderpfote bewegt sich beim Klettern                 |
| Pixel | Kratzen, Knabbern, Würgen, Fressen, Schlafen                                       | Passende semantische Pose; Würgen und Knabbern verwenden nicht versehentlich die Fressframes; Mund auf/zu beim Fressen |
| Pixel | Anschmiegen, Köpfchen, Schnurren, Pfote, Hinlegen/Rückenlage/Aufstehen             | Einzelne Übergänge und anschließende Schleifen, Ruhe bei reduzierter Bewegung, kein Sprung beim Blattwechsel           |
| Sara  | Idle/Laufen, ruhig/genervt/sauer reagieren                                         | 240 Spielpixel sichtbare Standhöhe, gleiche Identität, feste Sohlen und stabiler Rumpf                                 |
| Sara  | Kopf streicheln, Bauch kraulen, sauer bleiben                                      | Echte neue Kontaktposen; Blick nach unten; Hand trifft Pixel über vollständige Sequenz und spiegelverkehrten Eintritt  |
| Beide | Heimkehr links/rechts, friedlicher Abschluss, erfolgreiche/gescheiterte Versöhnung | Füße am Boden, kein Übermalen, passende Vorder-/Hintergrundreihenfolge, Dialog bleibt lesbar                           |

Der Pilot enthielt vollständige Pixel-Clipnamen, aber sein alter Frame-Adapter
bildete nicht jeden semantischen Ablauf vollständig ab. Saras Reaktionen und
Abschlüsse waren ausdrückliche Standplatzhalter. Die Produktionsprüfung muss
sichtbare Textur/Frames und reale Phasenwechsel beobachten; bloße Clipnamen oder
das Vorhandensein neuer Dateien sind keine ausreichende Abnahme.

## Umgebung und Gegenstände

| Familie           | Zu prüfende Ansichten/Zustände                                                                                                                                               |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Wohnzimmer        | Putz, Paneel, Boden, Decke, Tür, Fenster/Rahmen, Teppich; Sofa gemütlich/abgenutzt mit Kratzspuren; Vorhang und Riss                                                         |
| Gemeinsame Regale | Linkes/rechtes Ende, Mittelteil, Halterung, Bruchkante; intakt, beschädigt und eingestürzt                                                                                   |
| Vasen             | Terrakotta, Blau, Gold, Bauchige; zugehörige Terrakotta-/Blau-/Gold-Scherben                                                                                                 |
| Pflanzen          | Katzengras, Grünlilie, Basilikum, Petersilie, Minze; ganz, angeknabbert, gekippt und Erde                                                                                    |
| Bücher/Bilder     | Stapel, aufrechte und verstreute Bücher; Pixel-, Berlin-, Gemütlich-Bild sowie beide Poster; hängen, wackeln, fallen/liegen                                                  |
| Küche             | Putz, Boden-/Wandfliesen, Hocker, Tisch, Unterschränke, Wandschrank; Kühlschrank geschlossen, angelehnt und offen                                                            |
| Küchengegenstände | Tasse/Teller/Scherben, Futterbeutel ganz/verteilt, Mülleimer ganz/verteilt, Nudelglas ganz/kaputt/Glasscherben, Keksdose zu/offen, Tischdecke Muster/Haufen, Napf und Ball   |
| Schlafzimmer      | Bett samt Durchgang, Nachttisch, Schrank, Tür/Fenster, Putz/Boden; kurze Vorhänge/Risse, Katzenbett, Lampe, Läufer, Wäsche gefaltet/zerwühlt/verteilt, Korb aufrecht/geleert |
| Arbeitszimmer     | Tisch, Stuhl/Sitzanker, Regal/Bretter, Monitor/Tastatur; Papier gestapelt/verstreut, Stiftebecher ganz/verteilt, Poster und Lampe                                            |

Bilddichte und Spielmaß müssen getrennt bleiben. Manche Objekte nutzen
`setDisplaySize`, andere die intrinsische Framegröße. Bei dichteren Texturen müssen
beide Wege dieselben bisherigen logischen Maße liefern; dazu auch Origin,
Spiegelung, Rotation, Partikel, fallende Zustände, zugeschnittene Muster und
`TileSprite` prüfen. Neue Grafiken dürfen keine Körper durch transparente Ränder
oder veränderte Framegrößen vergrößern. Die Geometrie-Gegenprobe liegt in
`tests/unit/visual-overhaul-geometry.test.ts`.

## Licht, Kamera und Oberflächen

Jeden Raum bei Tag, Nachmittag, Dämmerung und Nacht ansehen. Der stufenlose
Regler dient als zusätzliche Zwischenstufenprobe; Lampe und Monitor bleiben
unabhängige Quellen. Fensterlicht beginnt im Glas, nicht am Rahmen, und fällt
in den Raum. Außenansicht/Mond bleiben hinter dem Rahmen und innerhalb der
Glasmaske. Parallax folgt der Kamera und ruht bei reduzierter Bewegung.
Neutral gezeichnete Material-Master dürfen keine alten hellen Tagesstrahlen oder
emissiv wirkenden Bildschirm-/Lampenpixel erzwingen, wenn die Quelle aus ist.

Für Desktop 1366×900, Tablet 1024×768 sowie Mobile 844×390 sind
Laufen/Springen, Heimkehr/Dialog, Versöhnung und Abschluss im tatsächlichen Spiel
zu prüfen. Auf Touch-Geräten bei 390×844 sowie Tablet-Hochformat wird stattdessen
die Drehsperre geprüft: laufende Runde pausiert, keine Eingaben oder Hintergrundzeit
werden nachgeholt, Rückdrehen erhält denselben Durchlauf. Menüs bleiben bedienbar. Kamera-, Dialog- und Ergebnisflächen bleiben vollständig erreichbar.
Emulation ersetzt keine Installation oder Speicher-/Leistungsmessung auf echten
mobilen Geräten; diese Ergebnisse nicht aus einem Desktop-Browser ableiten.

## UI und Veröffentlichung

Die fünf Dialogportrait-IDs behalten ihre Zuordnung; Kopf/Brille/Haar und
Blickrichtung bleiben über Ausdrücke konsistent. Loading-Grafik, App-Icons,
Albumvorschauen und Landingpage zeigen dieselben finalen Figuren/Objekte.
UI bleibt außerhalb der Weltbeleuchtung. DE/EN, lange Texte, Tastatur/Touch,
Hoch-/Querformat und fehlendes dekoratives Bild müssen lesbar bleiben.
Landing- und Raumaufnahmen entstehen aus dem echten integrierten Spiel.

Im Produktionsbuild sind die neuen Assets tatsächlich geladen, ohne DEV-Leiste,
Testzustandszugang oder Pilotseiten. Vorhandene Produktionsisolationstests sind
entsprechend auf diese Grenze anzupassen; ein früheres Verbot sämtlicher neuer
Pilot-Texturen ist nach der gewollten Produktionsumstellung kein gültiges Ziel.

Gezielte Prüfungen während der Arbeit; kein vollständiger lokaler Vorlauf vor
Ricos Sichtprüfung. Neue Screenshotreferenzen und deren Diff ansehen, niemals im
normalen Testlauf automatisch akzeptieren. Die absichtlichen Canvas-Fehlerproben
für fehlende Sara bzw. falsche Pixel-Größe müssen weiterhin tatsächlich die
aktuellen Atlanten treffen und einen Bildfehler erkennen.

## Abnahmestand

- Baselineinventar und Prüfplan angelegt.
- Fünf gezielte Geometrie-Gegenproben grün (vier Räume und Objektkatalog).
- Drei neue Figuren-Assettests grün: 28 unterschiedliche Sara-Reaktions-/
  Abschlussposen, Alpha/Ränder/Sohlen, Clipabdeckung und Texturbudget.
  Die acht Figurenatlanten benötigen aktuell 3.751.800 B PNG und 37.523.456 B
  reine RGBA-Bildfläche (35,785 MiB); Produktionsgrenzen: 4 MiB PNG, 40 MiB RGBA
  und höchstens 2048 Pixel je Achse. Dieser Wert umfasst keine Raum-/UI-Assets
  und behauptet keinen vollständigen Browser-/GPU-Speicherbedarf.
- Zwei Welt-Assetprüfungen decken alle 97 bisherigen Schlüssel sowie die neuen
  Exportgrößen, Quellenhashes, Alpha und getrennte PNG-/RGBA-Budgets ab.
  Der finale Katalog enthält 99 Schlüssel mit 96 gemeinsam genutzten PNG-Dateien:
  8.917.324 B PNG und 28.067.200 B reine RGBA-Bildfläche (26,767 MiB), begrenzt
  auf 10 MiB PNG und 32 MiB RGBA. Quellausschnitte liegen innerhalb ihrer Master.
- Acht echte Raumstarts (vier Räume jeweils Desktop/Mobile) bestätigen die
  unveränderten Kollisionskörper. Die Desktopkamera prüft zusätzlich tatsächliche
  Canvas-Zeichnungen gegen die logischen Framegrößen; Phasers Rundungspolster von
  0,5 Pixel vor dem Objekt-/Kameratransform wird dabei berücksichtigt.
- Neun Rendering-/Lichtfälle, sieben Bewegungsfälle und zwei grundlegende
  Renderingfälle sind gezielt grün. Eine eingefrorene Vorher-Messung aus dem
  Baselinecommit vergleicht echte Lauf- und Sprungeingaben einschließlich freiem
  Sprung; die neuen Pixelbilder behalten dabei den 52×52-Körper. Der Laufvergleich
  tastet den historischen Positionsmesspunkt mit echten Eingaben ab und wartet
  vor dem Idlevergleich auf das Ende der Landepose. Dadurch ändert eine andere
  RAF-Startphase auf Linux die exakten Physikerwartungen nicht.
- Die vollständige CI-Spielprüfung wird auf acht statt vier Gruppen verteilt;
  auch vollständige Release- und per Hand gestartete CI-Läufe behalten alle Fälle in acht
  Gruppen. Das 15-Minuten-Limit je Gruppe bleibt bestehen: Mit den dichteren
  Grafiken hatten zwei Vierergruppen bei laufenden Tests das Limit erreicht.
- Die Produktionsgegenprobe lädt die neuen Figuren regulär und zeichnet sie,
  während Pilotparameter weder DEV-Werkzeuge noch Testzustandszugang öffnen.
  Fünf Charmefälle prüfen Belly-/Sulk-Enden, Pause, Reset und reduzierte Bewegung;
  zwei weitere Fälle prüfen Fokus und Visibility während einer Runde.
- Die beiden Figurenreferenzen wurden für Darwin und das unveränderte offizielle
  QA-Abbild auf `linux/amd64` bewusst erneuert. Alte/neue Bilder und ihre Diffs
  wurden angesehen; beide normalen strikten Vergleiche sind auf beiden Systemen
  grün. Die Gegenproben scheitern gezielt am Bildvergleich: fehlende Sara mit
  11.021, vergrößerter Pixel mit 3.846 abweichenden Pixeln.
- Repräsentative echte Zustände sind gespielt: Kühlschrank offen, Beutel/Müll
  verteilt, Papier und Stifte umgeworfen, Lampe kaputt, Teppich verschmutzt,
  Wäsche/Korb umgeworfen, Sofa zerkratzt, Vorhang gerissen, Pflanze gekippt,
  Vase zerbrochen, Bücher umgestürzt und Regal eingestürzt. Die ersten vier
  Raumfamilien nutzen öffentliche Spielrouten; Sofa/Vorhang/Pflanze/Vase/Bücher/
  Regal nutzen öffentliche DEV-Playground-Eingaben mit neuer Objektkunst und
  klassischem Pixel. Das behauptet keine einzeln gespielte Abdeckung aller
  35 Katalogvarianten.
- Der öffentliche friedliche Schlafabschluss ist grün. Beim friedlichen
  Fensterfund im Arbeitszimmer wurde der echte Head-Abschluss erreicht. Sein
  Handziel folgt nun dem tatsächlichen sichtbaren Pixelanker statt einem festen
  Sitzplatz. Die vorhandene tiefere Kontaktpose 4 hält nach der angehobenen Pose;
  keine Figur wurde dafür verzerrt oder vom Boden versetzt. Der erneute öffentliche
  Ablauf prüft Ruhepose, 70-Pixel-Abstand und bestätigten Albumfund und ist grün.
  Sein echtes Bild samt vergrößertem Ausschnitt wurde angesehen: die Finger liegen
  am oberen Ohr-/Kopfrand. Die beiden Schlafzimmer-Schadensbilder und der
  Stiftebecher samt korrekter Rückmeldung wurden erneut gespielt und angesehen.
- Die Türkorrektur wurde in acht echten Raumstarts (Desktop/Mobile) erneut
  geprüft und angesehen. Sara passt stehend unter die höhere Türzarge. Das
  angehobene Küchenregal ist über dieselbe vorhandene Lauf-/Sprungroute erreichbar;
  Pixel steht dabei auf y=170. Die Türkorrektur besitzt nur die dokumentierte
  Küchenplattformausnahme. Schlafzimmerbild und Türzarge sind frei,
  der alte doppelte Türrahmen ist entfernt. Die Küchenhalter berühren lediglich
  die äußere Zierleiste und blockieren die Öffnung nicht.
  Nur die durch den Türhintergrund betroffenen Sara-Heimkehrreferenzen wurden
  für Darwin und offizielles Linux/amd64 erneuert; beide Vorher/Nachher/Diffs
  wurden angesehen und beide normalen strikten Vergleiche sind grün.
- Die Sofa-/Teppichkorrektur ist mit 39 gezielten Unitfällen und echten
  Sprung-/Kratz-/Teppichfällen geprüft. Pixel läuft unter dem vollständigen Sofa
  hin und zurück ohne hängen zu bleiben, springt auf y=388 und läuft anschließend
  wieder auf den Boden y=468. Das erste Regal und die friedliche Hauptzielroute
  bis Ballfund/Head-Abschluss bleiben erreichbar. Die alte eingefrorene
  Untersofa-Sprungmessung bleibt als Historie erhalten; nur dieser bewusste
  Hinderniskontakt wird jetzt sofort durch die tiefere Unterseite blockiert.
  Spawn, Laufmessung und freier Sprung werden weiterhin gegen die alte Messung
  geprüft. Haarballen y=506 liegt auf dem verschobenen Teppich, Pause/Reset
  erhalten seinen richtigen Anker. Wohnzimmer, Schlafzimmer und die tatsächlichen
  Schadensbilder wurden angesehen. Beide vorhandenen Darwin-Figurenreferenzen
  blieben im normalen strikten Vergleich grün; dafür wurden keine Referenzen
  erneuert.
- Die aktuelle Laufebene ist durch zwei gezielte Landmarken-/Stetigkeitsprüfungen
  und 13 Browserfälle abgedeckt: Boden486 bei Körper468, unveränderte alte
  Lauf-/Freisprungmessungen, Sofa388/Hocker398, freier Untersofaweg, Katzenbettruhe
  ohne Versatz, Head-Kontakt rechts und gespiegelt links, Belly-/Sulk-Abschluss,
  Pause/Reset und reduzierte Bewegung. Die strenge Kameragegenprobe prüft Desktop,
  Tablet, Mobile hoch und quer einschließlich vollständig sichtbarer Sohlen und
  freiem Dialogbereich; das korrigierte Framing und der echte Belly-Abschluss
  sind im gezielten Nachlauf grün. Standbild, beide Head-Richtungen, Belly,
  Sofa-/Hockerkontakt und Katzenbettruhe wurden im echten Spiel angesehen.
  Die vorhandene Sara-Heimkehrreferenz zeigt noch die frühere Fußebene und bleibt
  ebenso wie die inzwischen durch den blauen Ball überholte Ballreferenz bis zur
  damaligen lokalen Sichtfreigabe bewusst offen. Erst nach Ricos späterer
  Gesamtfreigabe wurden die Referenzen wie oben beschrieben erneuert.
- Die allgemeine Objekt-/Möbeltiefe wurde nach dem gemeinsamen Freeze mit acht
  echten Raumstarts und 17 gezielten Familienfällen geprüft; 22 gezielte
  Asset-/Geometrie-/Kühlschrankfälle sind ebenfalls grün. Alle vier Räume wurden
  auf Desktop und Mobile angesehen. Öffentliche Pfade prüfen kleinere Fridge
  samt Capture/Öffnung/Toproute, Kräuter- und Dosenfund mit Versöhnung, Papier und
  Stifte auf dem Schreibtisch, vergrößerten Stuhlkontakt, Katzenbett und Ruhepose
  auf gemeinsamer Fußebene, lange Vorhänge mit acht Rissen, Wäsche/umgestürzten Korb
  und abgezogene Tischdecke. Ergänzende DEV-Pfade prüfen klassische Bruch-/
  Fall-/Resetverträge; deren Darstellung bleibt bewusst ohne Produktionsprojektion.
  Eine neue Monitor-Überdeckung durch den später gezeichneten Tisch wurde
  gefunden und über die Zeichentiefe korrigiert. Standfuß und Tastatur liegen
  jetzt sichtbar auf dem Holz; unabhängige Lampen-/Monitorquellen und ausgeschaltete
  Quellen bei Nacht wurden geprüft und angesehen. Die kleinere Kühlschrankauflage
  bleibt friedlich nutzbar: Vor dem Sprung über die Dose hält Pixel mit realen
  Eingaben genügend Abstand, die Runde endet weiterhin mit null Schaden.
  Ein Vasenfall kann bereits Bücher werten; die Gegenprobe prüft weiterhin null
  Vasenscherben vor dem Bruch und die exakte Summe sämtlicher tatsächlicher
  Ereignisse. Keine Domain-/Scoringregel wurde für die Tests verändert.
- Bett mit Kopf-/Fußteil, weiße Schlafzimmer-Außenleisten und das zweite
  Studyfenster sind durch neun eng betroffene Browserfälle und sieben
  Geometrie-/Assetprüfungen abgesichert. Bettaufstieg, freier Unterpass,
  Katzenbettruhe und Reset sowie das ursprüngliche Studyziel auf allen drei
  Schwierigkeiten bleiben erreichbar. Schlafzimmer/Study wurden jeweils auf
  Desktop und Mobile angesehen; Poster und Fenster überdecken sich nicht.
  Beide Studyöffnungen verändern ihre Außenansicht gemeinsam mit der Kamera,
  ruhen bei reduzierter Bewegung und tragen unabhängig zum Mondlicht bei.
  Tages-/Nachtbilder wurden angesehen; eine zusätzliche vollständige
  Raumnachtaufnahme bestätigt einen einzigen sichtbaren Mond und eine gemeinsame
  Außenwelt hinter beiden Masken. Die spätere Bett-v5-Runde prüft die benannte
  Bettauflage370, Unterpass, Katzenbettruhe und Reset sowie das versetzte zweite
  Fenster bei x=690 mit Tag/Nacht, Parallax und reduzierter Bewegung. Elf gezielte
  Unit-/Assetfälle und acht eng betroffene Browserfälle waren grün. Die entfernten
  schwebenden Warntexte ändern den Domain-Warnzustand nicht; keine neue
  Screenshotreferenz wurde akzeptiert.
- Die gemeinsame Kipp-/Fallauflage verwendet vermessene Materialkontakte statt
  der Vorderkante einzelner Krümel: Dose+5, Stiftebecher+4, Mülleimer+3 und
  Wäschekorb+6 Pixel; Topfkontakte berücksichtigen die unveränderte −80°-Pose.
  Logische Objektanker, Körper und Wertung bleiben unverändert. Sieben echte
  öffentliche Wege prüfen Topf samt Erde/Reset, gefallenes Wandbild, eingestürztes
  Regal, Beutel/Müll, Dose samt Versöhnung, Papier/Stifte und Wäsche/Korb.
  Wandbild und Regaltrümmer liegen sichtbar auf y=486 bei logischem Boden y=468;
  die Dose auf der Arbeitsplatte bleibt logisch y=258 und sichtbar y=263. Die
  Endbilder werden nach abgeschlossener Streu-Animation beurteilt. Die echten
  Schadenaufnahmen liegen unter `/private/tmp/pixels409-spill-contact-final`,
  die präzisierten Materialanker unter `/private/tmp/pixels409-spill-contact-anchors`
  und der ruhende Stiftefall unter `/private/tmp/pixels409-spill-study-settled`.
- Der automatische Tageslauf beginnt mittags und erreicht mit dem echten
  Rundentimer die Nacht. Vier gezielte Unitfälle prüfen stetige Tagesfarben,
  Glasöffnungen, Timer/Pause/Reset und die begrenzte frühe Zielüberblendung.
  Die tatsächlichen öffentlichen Runden prüfen 45 % des Timers, fünf Sekunden
  Pause ohne Zeit- oder Lichtfortschritt, normale Sara-Heimkehr bei Nacht und
  Reset auf Mittag. Das frühe friedliche Schlafzimmerziel bleibt zunächst
  im Tageslicht, pausiert auch die Überblendung und empfängt Sara anschließend
  bei Nacht. Bilder dieser Folge wurden angesehen; Artefakte:
  `/private/tmp/pixels409-round-daylight`.
  Der Study-Nachweis trennt den echten Follow-Parallaxweg von der vollständigen
  Raumkamera für beide gleichgerichteten Strahlproben. DEV-Presets bleiben
  manuell; automatische Zeit verändert keine Rundendauer oder Wertung.
- Abschließende Konturprüfung: zwei kleine Kerneltests sichern unveränderte
  Quellen/Innenfarben, begrenzte Deckungsstufen, Atlaszelltrennung und deckende
  Kachelränder ohne Nähte. Fünf Figuren-/Weltassettests bestätigen weiterhin
  binäre Exporte, Quellenhashes und Budgets. Ein echter Spielablauf beobachtet
  geglättete Canvasquellen für Pixel, Sara und Sofa, unveränderte52×52-Körper,
  Fußebene486 und Reset. Beide Produktionsisolationstests sind grün;
  Pilotparameter öffnen weder DEV-Regler noch Testzugang.
  Die zwei strikten Figurenbilder sind auf Darwin und im exakten offiziellen
  QA-Image `mcr.microsoft.com/playwright:v1.64.1-noble` auf `linux/amd64`
  nachgeprüft. Bewusste Fehlerproben für falsche Pixelgröße und fehlende Sara
  scheitern weiterhin am Bildvergleich. Nur tatsächliche Framezeichnungen
  werden gestört, nicht die vorausgehende Kontur-Canvasableitung.
  Reviewartefakte: `/private/tmp/pixels409-contour-before` und
  `/private/tmp/pixels409-linux-review`. Ein vollständiger lokaler Testlauf
  wurde auf Ricos ausdrücklichen Wunsch ausgelassen.
- Rico hat die lokale Produktionsumstellung und PR-Erstellung freigegeben.
  Echte Geräte-/GPU-Speichermessungen
  und alle 35 einzeln gespielten Katalogvarianten wurden nicht durchgeführt.
  Keine Issue-Schließung aus diesem Plan.
