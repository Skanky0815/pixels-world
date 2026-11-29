# UI-Master · Visual Overhaul (#407)

Die neuen Porträts folgen dem [freigegebenen Grafikstandard](../../visual-standard.md):
feine Pixelcluster, dünne materialbezogene Konturen und erhaltene Identität.
Sara behält Brille, grüne Augen, blonden Pferdeschwanz mit dunklem Ansatz und
anthrazitfarbenen Hoodie. Pixel bleibt der graubraune Tabby mit cremeweißer Brust.
Ricos bekannte Haarfarbe, graue Seiten und Silbersträhne sind erhalten.

Die drei Dateien in `sources/` sind unveränderte Ausgaben des eingebauten
`image_gen`. Die [vollständigen Prompts und Referenzrollen](generation-prompts.md)
bleiben Bestandteil des Masters. Die alten Team-/Dialogentwürfe sind nur noch
historische Referenzen und werden vom aktuellen Spiel nicht geladen.

## Reproduzierbarer Export

```sh
node tools/assets/prepare-overhaul-ui.mjs
node tools/assets/prepare-app-icons.mjs
```

Alle sechs Porträts werden auf 256×256 exportiert. Saras vier Ausdrücke teilen
einen Maßstab und Ausschnitt aus einem gemeinsamen 2×2-Quellenblatt; nur Mimik
und Augenbrauen ändern sich. Nearest Neighbor übernimmt RGB unverändert,
Alpha ist ab 192 deckend und darunter transparent. Es gibt weder nachträgliche
Retusche noch Verformung einer Standfigur. Metadaten stehen in `metadata-v1.json`.
Spiel und Landingpage teilen dieselben neutralen Sara-/Pixel-Porträts; Texte
und Spiegelung bleiben bei den bestehenden Dialog-/CSS-Adaptern.

`pixel-walk-strip-v1.png` enthält exakt die sechs freigegebenen Pixel-Laufzellen
3–8 aus dem Figurenmaster, verlustfrei in einer 6×1-Zeile à 160×160 angeordnet.
`pixel-idle-v1.png` übernimmt unverändert die erste 160×160-Idle-Zelle für das
Landing-Hero-Maskottchen. Der Streifen dient Ladebild und Lauf-Maskottchen; Bewegungsreduktion und die bisherige
Ladebedienung bleiben erhalten. Die App-Icons verwenden das neue Pixel-Porträt,
einen deckenden auberginefarbenen Hintergrund und denselben sicheren
Maskierungskreis wie zuvor. Alle sechs Icon-Dateinamen und Manifestverträge
bleiben erhalten.

Native SVG-Symbole bleiben Vektoren mit dünner, bei 24 Pixeln lesbarer Kontur.
Buttons und Dialoge verwenden auberginefarbene Flächen, dezente Materialkanten
und warme helle Schrift; Canvas- und DOM-Dialog besitzen dieselben Rahmenfarben.
Bedienziele, Fokus, DE/EN, Flächenaufteilung und Geheimhaltung im Album werden
nicht durch neue Grafikvarianten verändert.

Spiel-/Album- und Landing-Aufnahmen wurden aus dem integrierten Produktionsspiel
gemäß [Aufnahmeanleitung](../../landing/README.md) erneuert. Die
[Aufnahmemetadaten](../../landing/capture-metadata-v2.json) dokumentieren den
Produktionsbuild, echte Spieleingaben und Datei-Prüfsummen. Die Sozialkarte nutzt
das vollständige Spielbanner; Porträts oder Raumteile wurden nicht in Screenshots
montiert.
