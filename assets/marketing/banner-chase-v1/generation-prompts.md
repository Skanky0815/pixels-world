# Banner: Spielerische Verfolgung bei Abenddämmerung

## Proportionenkorrektur: banner-chase-title-hand-v3.png

Integrierte Bildgenerierung; Bearbeitungsziel: `sources/banner-chase-title-hand-v2.png`. Lokale Landingpage-Vorschau verwendet diese Variante.

```text
Use case: precise-object-edit.
Input image 1 is the sole edit target: approved Pixel’s World banner except for the oversized reaching hand.
Change ONLY Sara's reaching right hand, on the LEFT of her body toward the cat. Reduce the whole hand (palm and fingers) to about 75% of its current size, anchored at the existing wrist/sleeve opening. It must look like a normal slender adult woman's hand proportional to her face and forearm, comparable in size to her other hand with modest perspective. Five anatomically correct digits, four slender fingers plus one thumb, with relaxed narrower spacing and gently bent fingers. Do NOT exaggerate the spread to display the finger count. Smaller palm, shorter fingers, natural reaching gesture. Keep wrist, arm, sleeve and pose in place.
Preserve the entire rest of the image with maximum fidelity: exact lettering “Pixel’s World”, Sara's face, hair, body and other hand, cat, sofa, room, sunset, colors and lighting. Keep wide 3:1 framing and opaque background. No additional changes.
```

## Handkorrektur: banner-chase-title-hand-v2.png

Integrierte Bildgenerierung, zwei gezielte Durchgänge. Erster Bearbeitungsinput: `sources/banner-chase-title-v1.png`. Zweiter Input: Ausgabe des ersten Durchgangs (vier Finger weiterhin sichtbar); nur der zweite Durchgang wurde als neuer Entwurf ausgewählt.

```text
Use case: precise-object-edit.
Input image 1 is the approved titled Pixel's World banner and sole edit target.
Correct ONLY Sara's anatomical RIGHT hand, the outstretched hand on the LEFT side of her body in the image reaching toward the cat (around x=950,y=250 in the 2172x724 source). It currently reads as four digits. Make this hand anatomically correct with exactly FIVE clearly distinct natural digits: one thumb and four fingers, including a visible little finger. Preserve the reaching gesture, wrist position, hand scale, perspective, warm sunset rim lighting and pixel-art texture. Natural finger joints and spacing, no extra digits.
Keep the rest of the entire image as unchanged as possible: exact title “Pixel’s World”, its placement and typography, Sara's face/hair/body/clothes/other hand, Pixel, poses, room, furnishings, sunset, lighting, colors, framing and 3:1 aspect ratio. No other additions or changes. Opaque image.
```

```text
Edit the reaching hand on the LEFT side of this banner (Sara's anatomical right hand). The previous edit still shows only FOUR fingertips. ADD ONE additional clearly visible slender finger between the middle horizontal finger and the lower diagonal finger, fanning all FOUR long fingers toward the left plus ONE thumb downward. Exactly FIVE exposed fingertips must be visibly countable, each with its own silhouette and gap: index, middle, ring, little finger, thumb. Slightly enlarge finger spread if necessary, preserve wrist and arm. This is the only requested change. Preserve exact title Pixel’s World and entire approved scene, characters, lighting, style and 3:1 composition.
```

## Titelergänzung: banner-chase-title-v1.png

Integrierte Bildgenerierung. Einzige Eingabereferenz und Bearbeitungsziel: `sources/banner-chase-source-v1.png`. Originalmotiv bleibt separat erhalten.

```text
Use case: compositing.
Asset type: finished illustrated game banner, very wide 3:1.
Input image 1 is the approved banner and sole edit target.
Add only the exact game title “Pixel’s World” to this image, in a single attractive prominent line in the upper-left portion, above Pixel and to the left of Sara's head. Use warm ivory lettering with a dark plum outline and restrained offset shadow, charming bold pixel-art game-title typography that remains legible when reduced. Keep comfortable outer margins. It can overlay wall pictures, but must not cover Pixel, Sara, or their faces. Text verbatim: Pixel’s World. Capital P and W, apostrophe s. No subtitle or additional text.
Preserve the entire approved illustration, composition, figures, anatomy, poses, facial expressions, sofa, sunset, lighting, textures, original 3:1 framing and colors as faithfully as possible. Do not redraw or move the characters or change the scene. The only change is adding the title. Opaque image.
```

Werkzeug: integrierte Bildgenerierung (Imagegen). Eigenständige Illustration, keine Spielaufnahme.

## Referenzen in Eingabereihenfolge

1. `assets/sara/unified-v1/sara-master-v1.png`: Saras Identität und Kleidung.
2. `assets/pixel/overhaul-pilot-v1/pixel-idle-walk-v1.png`: Pixels Identität und Fellzeichnung.
3. `assets/environment/living-room/overhaul-pilot-v1/sources/room-empty-source-v1.png`: Architektur, Materialien und Farbpalette des Wohnzimmers.

## Vollständiger Generierungsprompt

```text
Use case: illustration-story / identity-preserve.
Create ONE original illustrated promotional banner concept for the game Pixel's World, a very wide landscape composition approximately 3:1. This is NEW key art, not a screenshot, not a sprite sheet, and not an edit of the reference room.

Reference image 1 (Sara master): exact character identity, face, glasses, hair, outfit, anatomical proportions and fine pixel-art rendering. Preserve this specific Sara: young adult woman, green eyes, black rectangular glasses, blonde ponytail with darker roots and loose front strands, charcoal hoodie with pale drawstrings, fitted dark ripped-knee jeans, black lace-up ankle boots. Long-legged proportions as in the master, not chibi.
Reference image 2 (Pixel atlas): exact identity and fur markings of ONE cat only; do not reproduce the atlas. Pixel is a small gray-brown tabby with green eyes, cream muzzle/chest/paws, pink inner ears and nose, dark M forehead marking and striped ringed tail.
Reference image 3 (empty apartment): architecture, furniture, palette and detailed pixel-art material style only. Do not copy its lighting or composition literally.

Scene: a playful, lively chase in Sara's cozy Berlin Altbau living room at evening twilight. Sara tries to catch Pixel, leaning forward with a natural reaching arm and a small amused/exasperated smile. Pixel escapes her fingertips with an agile leap across the arm/back of the charcoal sofa, turning her head slightly back toward Sara with bright mischievous eyes. They are playing: no fear, violence, injury, grabbing the tail, falling person or aggressive expression. A single readable frozen story moment with clear direction of movement from Sara toward Pixel.
Composition: Sara and Pixel both prominent and completely visible, filling the central scene, with the sofa supporting the action and the tall window framing the dusk. Show Sara's full figure including boots and Pixel's whole body including ears, four anatomically correct limbs, paws and tail; no awkward overlaps or cropped extremities. One hand reaches naturally toward Pixel but does not touch her. Sara keeps a convincing planted supporting foot; clothes and ponytail follow her movement. Pixel is genuinely small: when sitting on the floor her head reaches about Sara's knee, approximately a quarter of Sara's standing height. Her jump raises her position, not her anatomical size. No second cat or extra person. Avoid a huge empty wall; distribute architecture and action into a cohesive banner.

Environment: warm gray/off-white plaster with white Altbau trim, dark walnut floor, charcoal fabric sofa with a muted aubergine cushion, a few familiar books and plants, tall off-white window with bordeaux curtain. Furniture perspective and feet feel grounded, close to the approved apartment. Keep the room lived-in but visually clean enough for the chase to read.
Lighting: evocative evening twilight, orange/peach sunset transitioning to violet and indigo outside the window; warm orange light enters from that one window, with consistent directional rim light on both characters, sofa, floor and floating hair strands, and soft cool violet room shadows. The main illumination must visibly come from outdoors, not a spotlight or a flat yellow filter.
Style: match the refined, finely detailed warm pixel-art look of the references: deliberate small pixel clusters, textured fabric, wood and fur, thin material-colored contours, readable expressive silhouettes. Polished cohesive game key art, not photorealistic, not vector art, not plastic 3D, not watercolor, not a different anime character. Preserve both characters' exact recognizability.
Output: one opaque finished wide illustration, edge-to-edge scene, no text, logos, labels, UI, dialogue boxes, frame, watermark, grid or checkerboard. Maintain comfortable margins for use as a repository banner and social preview.
```
