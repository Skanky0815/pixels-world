# Bannerentwurf: Sara jagt Pixel

Eigenständige illustrierte Key Art für Pixel’s World: spielerische Verfolgung im Wohnzimmer bei orange-violetter Abenddämmerung. Keine Spielaufnahme. Das ausgewählte Titelmotiv ist lokal in Landingpage, README und Linkvorschau eingebunden; noch nicht veröffentlicht.

- Original: `sources/banner-chase-source-v1.png`
- Format: PNG, 2172 × 724 Pixel (3:1), deckender Hintergrund
- SHA-256: `315f5bf2238432a870d05f0d9664460013793c47e2993c459baad240295cec0d`
- Unveränderte Ausgabe der integrierten Bildgenerierung; keine nachträgliche Bildbearbeitung.
- Vollständiger Prompt und Referenzrollen: [generation-prompts.md](generation-prompts.md).

Die bestehenden Figurenreferenzen bestimmen die Wiedererkennbarkeit; das Bild ersetzt keine Spielgrafiken oder Animationsatlanten.

## Entwurf mit Titel

`sources/banner-chase-title-v1.png`: 2172 × 724 Pixel. Integrierte Bildgenerierung, gezielte Bearbeitung des freigegebenen Motivs um den Titel „Pixel’s World“. Ebenfalls noch nicht aktiv eingebunden.

SHA-256: `e2e485f4f814ddf3cfeabbac93be2384f0e28958c5701147fb17972828e15ba0`

## Handkorrektur

`sources/banner-chase-title-hand-v2.png`: Titelmotiv mit fünf sichtbaren Fingern an Saras nach Pixel ausgestreckter rechter Hand. Unveränderte Ausgabe der integrierten Bildgenerierung. Noch nicht aktiv eingebunden.

SHA-256: `591ebf0dd9d034e1db7841f2aec2ba79f20cebde7886fcb362e86cf42a08d521`

## Lokale Landingpage-Vorschau

Die Landingpage verwendet jetzt `banner-chase-title-v1.jpg`, einen JPEG-Export (Qualität 90, unveränderte 2172 × 724 Pixel) der Proportionenkorrektur `sources/banner-chase-title-hand-v3.png`. Das PNG-Original bleibt erhalten. Der Export reduziert die Übertragungsgröße auf etwa 571 KiB und bleibt unter der bestehenden PWA-Cachegrenze. Keine Änderung der Cachegrenze.

Export ab Repositorywurzel:

```sh
sips -s format jpeg -s formatOptions 90 assets/marketing/banner-chase-v1/sources/banner-chase-title-hand-v3.png --out assets/marketing/banner-chase-v1/banner-chase-title-v1.jpg
```

Breites Motiv vollständig oberhalb der bisherigen Einstiegssektion aus Text/Startknopf und Wohnzimmer-Spielaufnahme; auf schmalen Bildschirmen proportional skaliert. Die bisherige Einstiegssektion behält ihr Layout. Lokaler Entwurf, noch nicht veröffentlicht. Frühere Varianten oben sind Entwicklungsstände.

## Gemeinsame Verwendung

Ausgewählte Quelle: `sources/banner-chase-title-hand-v3.png`. `assets/banner.png` ist eine bytegleiche Kopie für das README und die Linkkarten-Pipeline. Die Landingpage verwendet den oben dokumentierten JPEG-Export desselben Motivs. Linkkarte: `public/social/pixels-world.png`, erneuern mit `node tools/assets/prepare-social-card.mjs`. Frühere Entwürfe sind keine aktiven Exporte.

SHA-256 der ausgewählten PNG-Quelle und des README-Banners: `f015dafd3f6e001ebce6cffb36e17a4cb050ac78128340e17ad5ac812d5b3148`.
