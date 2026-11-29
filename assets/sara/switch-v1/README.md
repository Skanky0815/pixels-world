# Sara · Lichtschalter

Vier neue Armposen ergänzen die freigegebene Figur: Hand aus der Tasche,
Arm anheben, Schalter drücken, Hand zurücknehmen. Gesicht, Brille,
Pferdeschwanz, Hoodie, Jeans und Boots folgen der Produktionsreferenz.
Quelle: eingebautes Imagegen, [vollständiger Prompt](generation-prompts.md).

```sh
node tools/assets/prepare-sara-switch.mjs
```

Das unveränderte Original hat vier gleich breite Zellen in einer Reihe.
Der reproduzierbare Export verwendet 320×544-Zellen, sichtbare Standhöhe 480,
Sohlenzeile 511, Origin (0,5; 512/544), Darstellungsfaktor 0,5.
Alle Posen teilen den einmal aus dem Stand ermittelten Maßstab. Der feste
Oberschenkelanker gleicht allein Quellverschiebungen aus; keine Verformung.
Nearest Neighbor, originale RGB-Werte, binäres Alpha ab 192. Die bestehenden
weichen Laufzeitkonturen gelten auch für diesen Atlas.

Sara hält neben dem Türrahmen, hebt die Hand, drückt einmal und setzt ihren
Weg fort. Der Druck schaltet die dekorative Deckenleuchte ein. Linker Eintritt
spiegelt Figur und Schalter gemeinsam. Aktive Rundenzeit steuert Arm, Licht und
Gang; Pause hält alles an, Neustart verwirft den gesamten Ablauf.
Deckenleuchte und Wandschalter besitzen keine Körper oder Schadensstufen.
