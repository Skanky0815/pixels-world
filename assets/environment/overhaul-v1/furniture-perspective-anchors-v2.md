# Möbelperspektive · Anker der Master v2

Diese vier transparenten Imagegen-Originale ersetzen jeweils die entsprechende
v1-Quelle. Die vorhandenen Spielmaße und Sprungflächen bleiben erhalten. Der
gemeinsame Export verwendet weiterhin Nearest Neighbour, Alpha ≥192 und binäre
Ausgabealpha. Alle vier Quellen sind einzelne Objekte ohne Nachbarzellen; für den
Katalog genügt die vollständige 1×1-Quellzelle mit Alpha-Inhaltsbeschnitt.

Die folgenden Quellkoordinaten sind am unveränderten Master visuell vermessene
Materialanker. Alpha-Grenzen sind inklusive; die Außenmaße sind exakt ausgelesen.
Vorder-/Hinterfüße sind absichtlich getrennt gezeichnet. Ausgabekoordinaten sind
Näherungen nach der bisherigen unabhängigen Skalierung auf die festen Spielmaße,
keine Vorgabe zur Verschiebung von Physikkörpern oder Plattformen.

| Schlüssel     | Quelle / Maße                            | Alpha-Inhalt x/y/b/h | Materialanker im Master                                                                                                                      | Entsprechung im bisherigen Spielmaß                                            |
| ------------- | ---------------------------------------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| study-desk    | `sources/desk-source-v2.png`, 1723×913   | 91/96/1541/727       | hintere Plattenkante y96; vordere Oberkante ca. y159; Plattenunterkante ca. y190; Hinterfüße ca. y724; Vorderfüße y822                       | 280×148: Platte hinten y0, vorne ca. y13; hintere Füße y128, vordere Füße y148 |
| kitchen-table | `sources/table-source-v2.png`, 1572×1001 | 48/128/1477/776      | hintere Plattenkante y128; vordere Oberkante ca. y212; Unterkante ca. y239; Hinterfüße ca. y773; Vorderfüße y903                             | 220×140: Platte hinten y0, vorne ca. y15; hintere Füße y116, vordere Füße y140 |
| kitchen-stool | `sources/stool-source-v2.png`, 1341×1173 | 175/115/990/1009     | hintere Sitzkante y115; vordere Oberkante ca. y213; Unterkante ca. y278; Hinterfüße ca. y840; Vorderfüße y1123                               | 80×70: Sitz hinten y0, vorne ca. y7; hintere Füße y50, vordere Füße y70        |
| study-chair   | `sources/chair-source-v2.png`, 898×1751  | 47/49/803/1670       | Lehnenoberkante y49; obere hintere Sitzauflage ca. y950; vordere Sitzkante ca. y1076; hintere Rollen ca. y1520; vordere mittlere Rolle y1718 | 80×156: Sitzauflage roh ca. y84; hinten Rollen y137, vorne y156                |

Beim Stuhl die vorhandene explizite Sitz-Verankerung an die neue Quelle anpassen:
Die neue Sitzauflage liegt relativ zum Alpha-Inhalt bei etwa 0,54 statt zuvor
0,59. Empfohlene `verticalAnchors`: `[0,0]`, `[0.54,88/156]`, `[1,1]`.
Damit bleibt der ursprüngliche physikalische Sitz y400 bei Lehnenoberkante y312
erhalten. Eine gewünschte größere Darstellung ist getrennt und proportional um
diesen Sitzanker zu lösen; nicht den Körper oder die Sprungfläche verschieben.

Tisch- und Schreibtischgegenstände gehören auf die sichtbare Plattenfläche etwas
unterhalb ihrer hinteren Kante. Die Quelle enthält keine Gegenstände und keine
eingebackenen Raumlichter. Eine reine Gesamtverschiebung des Möbelbildes würde
den vorhandenen Sprungkontakt verändern; Root stimmt die Materialanker mit der
gemeinsamen Tiefenprojektion ab. Monitor und Tischdecke sind eigene Texturen.

Die vier v2-Master wurden nach der Erzeugung einzeln visuell geprüft: vier
lesbare Füße beziehungsweise fünf getrennte Rollen, keine abgeschnittenen
Materialteile, transparente Durchblicke, unveränderte Walnuss-/Eiche-/Navy-
Identität. Prompts und Referenzrollen stehen vollständig in
[furniture-perspective-prompts-v2.md](furniture-perspective-prompts-v2.md).
