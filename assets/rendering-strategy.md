# Renderingpilot und gemeinsame Master-Assets (#404/#408)

Grundlage ist der [freigegebene Grafikstandard](visual-standard.md) aus #403.
Der opt-in Entwicklungsaufruf `/play.html?art=overhaul&room=study&light=evening`
verwendet die echte Spielszene, Physik, Ziele, Heimkehr, Dialoge und Eingaben.
Unter „Grafik & Licht“ lassen sich die Lichtvergleiche öffnen. Ohne `art=overhaul`
bleibt die bisherige Darstellung aktiv. Produktionsbuilds enthalten weder dieses
DEV-Profil noch seine Pilotgrafiken und Lichtregler.

Für eine kurze lokale Sichtprüfung kann der Server mit
`npm run dev -- --mode e2e --port 5404 --strictPort` gestartet werden.
Mit zusätzlichem `&round-profile=fast` dauert die Runde nur 8–10 Sekunden,
damit Sara schnell zur Kamera-/Dialogprüfung erscheint. Dieses kurze Profil
existiert ausschließlich in der expliziten E2E-Konfiguration.

## Darstellungsvertrag

Textur, Frame, Origin und sichtbarer Maßstab sind von Pixels Physikkörper getrennt.
Der Pilot erzeugt dessen bisherigen 32×32-Framevertrag als leere Canvas-Textur;
Körpermaß 52×52, Spawn, Offsets, Geschwindigkeiten, Sprünge und Kontakte bleiben
erhalten. Die eigentlichen Figuren werden aus den freigegebenen hochauflösenden
Sheets gezeichnet. Alter Sara-/Charme-/Abschlussgrafikdownload entfällt im Piloten.
Der kleine alte Pixel im Ladebildschirm bleibt bis zur UI-Überarbeitung #407.

Saras sichtbare Idle-Höhe von 240 Spielpixeln ist die ausdrücklich freigegebene
Ausnahme zur bisherigen Größe; Bodenanker und Heimkehrpositionen bleiben erhalten.
Ihre Textur-/Clipdefinition kommt aus demselben Profil wie Maßstab und Origin.
Während eines Dialogs berücksichtigt die Kamera die größere Figur vertikal;
außerhalb dieser Phase folgt sie Pixel wie zuvor.

**Noch fehlende Produktion:** Saras neue Reaktionen und Streichel-/Abschlussposen
sind noch nicht gezeichnet. Der DEV-Pilot zeigt dort ausdrücklich die neue
Standpose, bei unverändertem Spiel-/Ergebnisablauf. Das ist keine Abnahme der
vollständigen Animationsproduktion. Möbel und Raumgrafiken verwenden bis #406
die bestehenden interaktiven Assets und Kollisionsflächen.

## Responsive Strategie und Budget

Desktop, Tablet und Mobile verwenden dieselben fünf Figurentexturen. Sara wurde
ohne Änderung der zwölf Frame-Bilddaten von 3×4 auf 4×3 Zellen umgepackt:
1536×1728 statt 1152×2304 Pixel. Alle Pilot-Figurentexturen bleiben damit unter
2048 Pixeln pro Achse. Das ist ein konservatives Atlasziel, keine Garantie für
jedes denkbare Gerät.

| Master-Textur       | Größe     |  PNG-Dateigröße |              RGBA-Bildfläche |
| ------------------- | --------- | --------------: | ---------------------------: |
| Pixel Idle/Lauf     | 480×480   |       191.268 B |                    921.600 B |
| Pixel Bewegung      | 768×576   |       224.501 B |                  1.769.472 B |
| Pixel Interaktionen | 768×576   |       235.710 B |                  1.769.472 B |
| Pixel Charme        | 768×960   |       382.562 B |                  2.949.120 B |
| Sara Idle/Lauf      | 1536×1728 |       711.642 B |                 10.616.832 B |
| **Summe**           |           | **1.745.683 B** | **18.026.496 B (17,19 MiB)** |

Die RGBA-Spalte beschreibt nur eine unkomprimierte Bildfläche je Textur, nicht
den gesamten Browser-/GPU-Speicher. Decoder, Canvas-Backing-Stores, Szenenbilder
und temporäre Kopien benötigen zusätzlichen Speicher. Die 960×540-Lichtmaske
benötigt weitere 2.073.600 B pro Bildfläche, der leere Physiktreiber 102.400 B.

Der Pilot prüft maximal 2 MiB komprimierte und 20 MiB dekodierte Figurenbilder
sowie 2048 Pixel je Achse. Die getrennten Pixel-Sheets vermeiden große leere
Zellflächen und erlauben später bedarfsgerechtes Laden einzelner Aktionsgruppen;
eine größere Sammeltextur ist hier kein notwendiger Optimierungsschritt.
Nearest Neighbor und unveränderte Frame-Bilddaten erhalten die freigegebene
Qualität. Separate Mobile-Bildvarianten sind anhand dieses Piloten nicht nötig.
Bei den vollständigen Sets #405–#407 müssen Gesamtbudget, aktive Raumassets,
Startladezeit und Speicher auf echten mobilen Geräten erneut gemessen werden;
die Browserprüfungen ersetzen diese Hardwareprüfung nicht.

## Lichtvertrag für die folgende Asset-Produktion

Fensterlicht, Lampenlicht und Monitorlicht sind unabhängig von den Bildquellen.
Der Canvas-Pilot verwendet eine gemeinsame Multiplikationsmaske über der Welt:
vier interpolierte Stufen von Tag über späten Nachmittag und Abenddämmerung
bis zur Nacht, weicher Fensterstrahl, warmer Lampen- und kühler Monitorschein.
Der Regler „Tageszeit“ macht alle Zwischenstufen sichtbar; die Auswahl springt
zu den vier Referenzzeiten. `light=afternoon|evening|night|day` wählt den Einstieg.
Zur Nacht blendet sich ein nativer Pixel-Mond hinter dem Glas ein und bewegt
sich mit der Außenansicht. Fensterlicht wird warmes Nachmittagslicht, dann
schwächeres Dämmerungslicht und schließlich kühleres Mondlicht. Die Quellen sind über die Regler einzeln
schaltbar. Eine neue Maske wird nur bei veränderten Einstellungen oder
Lampenpositionen/-zuständen gezeichnet. Der Monitor ist an seiner bestehenden
Raumdekoration verankert. Lampen folgen dem echten Objekt inklusive Drehung;
nach dem Bruch entfällt ihr Schein, ein Szenenreset stellt ihn wieder her.

Weltobjekte und Figuren liegen unter der Lichtmaske; Dialog, Minispiel und
Ergebnis liegen darüber. Die Dialogebene ist dazu von Saras Weltfigur getrennt.
Schrift, Bedienelemente und Portraits werden nicht abgedunkelt. Der Lichtschalter
steuert den **Schein**, nicht bereits eingemalte helle Bildschirm-/Lampenpixel.

Für #406/#407 gilt: neutrale Material-Master, separat gehaltene Fenster/
Außenansichten, Emissionsflächen für Bildschirm und Leuchtmittel sowie
getrennte statische Kontaktschatten vorsehen. Keine neue stark gerichtete
Tageszeitbeleuchtung in jede Objekttextur einzeichnen. Vorhandenes eingemaltes
Licht wird beim jeweiligen Neuzeichnen entfernt, nicht automatisch durch diese
Maske. Fenster-/Lampen-/Monitorpositionen werden aus den Raum-/Objektverträgen
abgeleitet; keine Verschiebung bestehender Kollisionsobjekte für einen Lichtstrahl.
Die Strahlen beginnen an denselben einzelnen Glasöffnungen wie die Außenmaske,
nicht an den äußeren Rahmenmaßen; alle Fenster einer Szene werden berücksichtigt.
Linke Fenster werfen den Schein nach rechts in den Raum, rechte Fenster nach links.
Der eigenständig getönte Himmel bleibt von der Raum-Multiplikationsmaske
ausgenommen. Seine Farbe wird für den Canvas-Renderer über eine maskierte
Multiplikationsebene statt `Image.setTint` gezeichnet; der Mond bleibt davor hell.
„Fensterlicht“ schaltet nur den in den Raum fallenden Schein, nicht die Tageszeit
draußen. Die bestehenden Rahmen, Möbel und Texturen enthalten teilweise noch
eingemaltes Tageslicht; dessen Entfernung gehört weiterhin zur Asset-Produktion.

Dieser erste Vergleich besitzt noch keine dynamischen Schlagschatten,
Normalmaps, Okklusion durch Möbel oder automatisch fortschreitende Tageszeit.
Der Tagesablauf/Wetterumfang bleibt #138 nach Version 1.0 vorbehalten. Der Pilot
schafft die gemeinsame Darstellungsgrenze und prüft die Canvas-Möglichkeit.

## Fenstertiefe durch Parallax

Die [gemeinsame Außenansicht](environment/window-parallax-v1/README.md) liegt als
eigene, durch Glasöffnungen maskierte Ebene über der bisherigen Glasfüllung.
Rahmen und Fensterbank bleiben fest; die Szene zeichnet Möbel, Figuren und
Fensterlicht weiterhin in der bisherigen Reihenfolge und an denselben Ankern.
Ein begrenzter Anteil der tatsächlichen Kamerafahrt verschiebt ausschließlich
das Panorama. Der Schalter „Fenstertiefe“ und reduzierte Bewegung lassen die
Ansicht ruhig. Quelle und reproduzierbarer 384×256-Export sind separat erhalten;
alle Räume verwenden dieselbe Textur (zusätzlich 0,375 MiB RGBA-Bildfläche).
Für #406 werden Außenansichten und Rahmen bereits als getrennte Master geplant.

## Gezielte Prüfungen

`overhaul-rendering.spec.ts` vergleicht gleiche echte Lauf-/Sprungeingaben mit
alter/neuer Darstellung, misst den Körper und beobachtet den Canvas-Physiktreiber.
Die Heimkehr prüft Sara samt Dialog in 1366×900, 1024×768, 390×844 und 844×390;
die beiden lokalen Lichtquellen werden im Arbeitszimmer über reale Regler
geschaltet und mit festen Bildausschnitten gegengeprüft. Die vier Tageszeiten,
eine echte Regler-Zwischenstufe und getrenntes Außen-/Fensterlicht werden
ebenfalls über sichtbare Bildausschnitte geprüft. Die E2E-DEV-Testinstanz
verwendet dafür auf Port 4179 explizit den E2E-Modus und denselben unveränderlichen
Observer. Der normale DEV-Testserver auf Port 4176 bleibt ohne E2E-Observer;
die Debug-Prüfungen sichern diese Trennung weiterhin ab.
Produktionsisolation und die übrigen klassischen Kamera-/Dialogfälle bleiben
eigenständige Gegenprüfungen.
