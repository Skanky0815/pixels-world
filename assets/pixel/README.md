# Pixel · aktuelle Spielanimationen

Die aktive Grafik liegt unter `overhaul-pilot-v1/`: vier gemeinsam verwendete Atlanten
für Idle/Laufen, weitere Bewegung, Interaktionen und Charme. Spiel und
`/animation-compare.html` verwenden dieselben Posen, Größen und Pfotenanker.

```sh
node tools/assets/prepare-overhaul-pilot.mjs
```

Die sichtbare Idle-Höhe beträgt 60 Spielpixel. Idle/Laufen verwenden 160×160-Zellen,
die übrigen Atlanten 192×192-Zellen, jeweils Faktor 0,5. Ein gemeinsamer Maßstab pro
Quellenblatt erhält die Anatomie; nur der Kontaktanker wird pro Pose ausgerichtet.
Die Metadaten neben den vier PNGs enthalten Quellbounds, Korrekturen, Clips und
Geschwindigkeiten. Der Export verändert die Originalquellen nicht.

Die ausgewählten Imagegen-Originale und gemeinsame Figurenstudie liegen unter
`overhaul-pilot-v1/sources/`; vollständige [Prompts](overhaul-pilot-v1/generation-prompts.md)
und [Grafikstandard](../visual-standard.md) bleiben verbindlich. Kletterpfoten und
Fressmund stammen aus den dokumentierten v2-Korrekturen. Zusätzliche Charme-Übergänge
halten Pixels Anatomie beim Hinlegen und Aufrichten stabil.

Die früheren 32×32-/Charme-Atlanten, vergrößerten Vorschaubilder und ihre alten
Exportskripte sind in #432 entfernt. Der bestätigte Idle-Master und unveränderte
Originalquellen bleiben als Identitäts- und Herkunftsreferenzen erhalten; die
[ursprünglichen Prompts](generation-prompt.md) bleiben dokumentiert.

App-Icons werden aus dem aktuellen UI-Porträt erzeugt:
`node tools/assets/prepare-app-icons.mjs`. Sie stehen kanonisch unter `public/icons/`.
