# Prompt-Paket · „Der perfekte Plan“ (A6 · Amber Noir)

**Format:** 9:16 · 30 s · Erzählstimme Deutsch · Figuren sprechen nicht
**Empfohlene Plattform:** Google Flow · Veo 3.1 Fast · 9:16 · 8-s-Clips · 1 Ergebnis pro Prompt
**Status:** Storyboard freigegeben. Bilder und Clips sind noch nicht erzeugt.

Die Prompts sind auf Englisch, weil Bild- und Videomodelle damit am zuverlässigsten arbeiten. Erzählung, Untertitel und Titel sind auf Deutsch.

## So benutzt du das Paket

1. **Charakterbilder** (Abschnitt A) mit deinem Bildgenerator erzeugen. Dabei jeweils das angegebene Stilbild aus `referenzen/` anhängen. Das beste Ergebnis auswählen.
2. **Startbilder** (Abschnitt B) erzeugen. Dabei anhängen: das Stilbild + beide fertigen Charakterbilder als Identitätsreferenz. Jedes Startbild prüfen: richtige Figuren, Kleidung, Hände, Hals, kein Text im Bild.
3. **Videoclips** in Flow: *Video → Frames → Start* = das Startbild, dann den Bewegungs-Prompt einfügen. Prüfen, dass das Startbild wirklich im Start-Slot sitzt.
4. **Schnitt:** aus jedem Clip nur den angegebenen Bereich verwenden, an die echte Sprachaufnahme anpassen (Abschnitt C), dann Ton und Untertitel (Abschnitt D).

Die Bilder in `referenzen/` geben **nur Zeichenstil und Licht** vor – nicht die rote Kapuzenjacke oder die Orte daraus.

| Datei | Wofür |
|---|---|
| `referenzen/shop-full-body.jpg` | Ganzkörper-Silhouette, Hals, Füße |
| `referenzen/cafe-face-and-light.jpg` | Gesicht, Hände, Bernstein-/Pflaumenlicht |
| `referenzen/apartment-style-example.png` | Hochformat-Komposition, Innenraumlicht |

---

## A · Charakterbilder

### Kurt

**Anhängen:** `referenzen/shop-full-body.jpg` (Stil)

```text
Two-dimensional A6 illustration: compact matte-black round heads connected by short black necks, small cream-white eye marks and a compact cream line mouth, simplified black mitten-like hands and thin black stick limbs, angular drawn contours and restrained cel shading. Warm amber light falls into deep plum shadows in a layered full-color illustrated setting. Not a glossy 3D toy, not a photoreal person.

Kurt, an adult man drawn as a lanky stick figure: compact matte-black round head, short connected black neck, small cream-white eye marks, compact cream line mouth, simplified black hands and thin black stick limbs. He wears an olive-green bomber jacket with ribbed cuffs and a front zip, dark charcoal trousers and black sneakers. Shown twice: once bare-headed, once wearing the mask. Over his round black head he wears a too-small mustard-yellow knitted ski mask stretched tight; the two eye holes have slipped slightly sideways, so the cream eye marks peek out at the edges, and the mouth hole sits crooked. Both arms hang naturally; hands empty; two distinct legs, grounded feet.

Plain deep-plum studio backdrop with one warm amber side light. No props, no environment.

Portrait 9:16 identity sheet: two separated full-body views of Kurt side by side (left bare-headed front view, right masked three-quarter view), same scale and wardrobe, clear gap between them. Identity reference only, not a video opening frame.

Copy only the reference's drawing and light grammar, not its orange hoodie, character or location. No text, letters, signage words, logos, captions or watermark anywhere. No extra limbs, no disconnected head or neck, no realistic fingers, no open speaking mouth, no speech bubbles.
```

### Kassiererin

**Anhängen:** `referenzen/cafe-face-and-light.jpg` (Stil)

```text
Two-dimensional A6 illustration: compact matte-black round heads connected by short black necks, small cream-white eye marks and a compact cream line mouth, simplified black mitten-like hands and thin black stick limbs, angular drawn contours and restrained cel shading. Warm amber light falls into deep plum shadows in a layered full-color illustrated setting. Not a glossy 3D toy, not a photoreal person.

An older cashier drawn as a stick figure: compact matte-black round head, short black neck, small cream-white eye marks behind thick round cream-rimmed glasses, compact cream line mouth, a small grey hair bun on top of the head, simplified black hands and limbs. She wears a petrol-teal store vest over a light grey shirt. Calm, unimpressed expression: eyelids half lowered, mouth a flat short line. Arms relaxed, hands empty.

Plain deep-plum studio backdrop with one warm amber side light. No props, no environment.

Portrait 9:16 identity sheet: two separated views of the cashier (front full body, three-quarter half body), same scale and wardrobe, clear gap. Identity reference only, not a video opening frame.

Copy only the reference's drawing and light grammar, not its orange hoodie, character or location. No text, letters, signage words, logos, captions or watermark anywhere. No extra limbs, no disconnected head or neck, no realistic fingers, no open speaking mouth, no speech bubbles.
```

---

## B · Einstellungen: Startbild + Bewegung

### Einstellung 1 · 0:00–0:05

**Anhängen:** `referenzen/apartment-style-example.png` (Stil) + Charakterbild Kurt (Identität)
**Clip-Einstellungen:** Veo 3.1 Fast · 9:16 · 8 s · Startbild = dieses Bild · verwendeter Bereich: Clip 1 · 0,5–5,5 s

**Startbild-Prompt**
```text
Two-dimensional A6 illustration: compact matte-black round heads connected by short black necks, small cream-white eye marks and a compact cream line mouth, simplified black mitten-like hands and thin black stick limbs, angular drawn contours and restrained cel shading. Warm amber light falls into deep plum shadows in a layered full-color illustrated setting. Not a glossy 3D toy, not a photoreal person.

Kurt, an adult man drawn as a lanky stick figure: compact matte-black round head, short connected black neck, small cream-white eye marks, compact cream line mouth, simplified black hands and thin black stick limbs. He wears an olive-green bomber jacket with ribbed cuffs and a front zip, dark charcoal trousers and black sneakers. He sits in the driver's seat, still bare-headed, holding the rolled-up mustard-yellow knitted ski mask in both black hands just above his head, about to pull it on. An empty black sports bag lies on the passenger seat.

Inside a dented dark-red 1990s hatchback parked at the edge of the petrol station: worn seats, a small rear-view mirror, rain streaks on the windscreen, the amber glow of the station canopy shining in through the glass.

Portrait 9:16 close shot from the passenger side: Kurt's head, shoulders and both hands fill the upper middle; the steering wheel at lower left; through the windscreen the blurred amber petrol station. One single image, not a multi-panel sheet.

No text, letters, signage words, logos, captions or watermark anywhere. No extra limbs, no disconnected head or neck, no realistic fingers, no open speaking mouth, no speech bubbles. Copy only the reference's drawing and light grammar, not its orange hoodie, character or location.
```

**Bewegungs-Prompt**
```text
Kurt tugs the too-small mustard-yellow ski mask down over his round black head; it sticks, he yanks harder, it snaps into place with the eye holes slipping sideways. He blinks once through the crooked holes. Rain runs down the windscreen; very slow push-in. Silent, non-speaking actor, mouth stays a small still line. Quiet engine idle and rain only. No narration, no text.
```

*Erzählung (nur im Schnitt):* „Kurt hatte alles geplant. Maske. Tasche. Fluchtwagen mit laufendem Motor.“ · *Ton:* Motor im Leerlauf, Regen aufs Dach, Strickmaske dehnt sich/schnappt

### Einstellung 2 · 0:05–0:09

**Anhängen:** `referenzen/cafe-face-and-light.jpg` (Stil) + Charakterbild Kurt (Identität)
**Clip-Einstellungen:** Veo 3.1 Fast · 9:16 · 8 s · Startbild = dieses Bild · verwendeter Bereich: Clip 2 · 1–5 s

**Startbild-Prompt**
```text
Two-dimensional A6 illustration: compact matte-black round heads connected by short black necks, small cream-white eye marks and a compact cream line mouth, simplified black mitten-like hands and thin black stick limbs, angular drawn contours and restrained cel shading. Warm amber light falls into deep plum shadows in a layered full-color illustrated setting. Not a glossy 3D toy, not a photoreal person.

Kurt, an adult man drawn as a lanky stick figure: compact matte-black round head, short connected black neck, small cream-white eye marks, compact cream line mouth, simplified black hands and thin black stick limbs. He wears an olive-green bomber jacket with ribbed cuffs and a front zip, dark charcoal trousers and black sneakers. Over his round black head he wears a too-small mustard-yellow knitted ski mask stretched tight; the two eye holes have slipped slightly sideways, so the cream eye marks peek out at the edges, and the mouth hole sits crooked. He leans toward the rear-view mirror; his right hand is pushed into his right jacket pocket, the pocket fabric poking forward as if hiding a pistol.

Inside a dented dark-red 1990s hatchback parked at the edge of the petrol station: worn seats, a small rear-view mirror, rain streaks on the windscreen, the amber glow of the station canopy shining in through the glass.

Portrait 9:16 shot over Kurt's shoulder: the rear-view mirror in the upper third shows his masked face reflected; his shoulder and pocket hand in the lower foreground. One single image.

No text, letters, signage words, logos, captions or watermark anywhere. No extra limbs, no disconnected head or neck, no realistic fingers, no open speaking mouth, no speech bubbles. The pocket shape must not show a real weapon.
```

**Bewegungs-Prompt**
```text
Kurt narrows his eyes at his reflection in the rear-view mirror, jerks the pocket forward three times in a mock-threatening gesture, then gives himself one firm, satisfied nod. Camera holds still. Silent, non-speaking actor, mouth a small still line. Quiet indicator ticking. No narration, no text.
```

*Erzählung (nur im Schnitt):* „Er übte seinen gefährlichsten Blick. Dreimal.“ · *Ton:* Blinker-Ticken, 3× Jackenstoff-Rascheln

### Einstellung 3 · 0:09–0:13

**Anhängen:** `referenzen/shop-full-body.jpg` (Stil) + Charakterbild Kurt (Identität)
**Clip-Einstellungen:** Veo 3.1 Fast · 9:16 · 8 s · Startbild = dieses Bild · verwendeter Bereich: Clip 3 · 2–6 s

**Startbild-Prompt**
```text
Two-dimensional A6 illustration: compact matte-black round heads connected by short black necks, small cream-white eye marks and a compact cream line mouth, simplified black mitten-like hands and thin black stick limbs, angular drawn contours and restrained cel shading. Warm amber light falls into deep plum shadows in a layered full-color illustrated setting. Not a glossy 3D toy, not a photoreal person.

Kurt, an adult man drawn as a lanky stick figure: compact matte-black round head, short connected black neck, small cream-white eye marks, compact cream line mouth, simplified black hands and thin black stick limbs. He wears an olive-green bomber jacket with ribbed cuffs and a front zip, dark charcoal trousers and black sneakers. Over his round black head he wears a too-small mustard-yellow knitted ski mask stretched tight; the two eye holes have slipped slightly sideways, so the cream eye marks peek out at the edges, and the mouth hole sits crooked. He strides determinedly toward the shop, mid-step, chest out, the empty black sports bag in his left hand.

A small, lonely roadside petrol station at night in light rain: a flat canopy with warm amber lights, two old fuel pumps, a small glass-fronted shop with an automatic sliding glass door, wet asphalt reflecting amber light, deep plum night sky.

Portrait 9:16 medium-wide shot from the side: Kurt in the left half walking right toward the closed, glowing automatic sliding glass door on the right; full body visible, feet on wet asphalt with amber reflections. One single image.

No text, letters, signage words, logos, captions or watermark anywhere. No extra limbs, no disconnected head or neck, no realistic fingers, no open speaking mouth, no speech bubbles. Copy only the reference's drawing and light grammar, not its orange hoodie, character or location.
```

**Bewegungs-Prompt**
```text
Kurt marches confidently to the automatic sliding door, but it stays shut; he walks face-first into the glass with a comic bonk, bounces back a small step and wobbles. The door remains closed. Camera static. Silent, non-speaking actor. Footsteps on wet asphalt, a dull glass thump. No narration, no text.
```

*Erzählung (nur im Schnitt):* „Dann ging es los. Die Tür … sah das anders.“ · *Ton:* Schritte auf nassem Asphalt, dumpfes Glas-BONK genau auf „anders“

### Einstellung 4 · 0:13–0:19

**Anhängen:** `referenzen/cafe-face-and-light.jpg` (Stil) + Charakterbild Kurt + Charakterbild Kassiererin (Identität)
**Clip-Einstellungen:** Veo 3.1 Fast · 9:16 · 8 s · Startbild = dieses Bild · verwendeter Bereich: Clip 4 · 1–7 s

**Startbild-Prompt**
```text
Two-dimensional A6 illustration: compact matte-black round heads connected by short black necks, small cream-white eye marks and a compact cream line mouth, simplified black mitten-like hands and thin black stick limbs, angular drawn contours and restrained cel shading. Warm amber light falls into deep plum shadows in a layered full-color illustrated setting. Not a glossy 3D toy, not a photoreal person.

An older cashier drawn as a stick figure: compact matte-black round head, short black neck, small cream-white eye marks behind thick round cream-rimmed glasses, compact cream line mouth, a small grey hair bun on top of the head, simplified black hands and limbs. She wears a petrol-teal store vest over a light grey shirt. She stands behind the counter in the foreground, seen from behind her shoulder, face in three-quarter view. Opposite her: Kurt, an adult man drawn as a lanky stick figure: compact matte-black round head, short connected black neck, small cream-white eye marks, compact cream line mouth, simplified black hands and thin black stick limbs. He wears an olive-green bomber jacket with ribbed cuffs and a front zip, dark charcoal trousers and black sneakers. Over his round black head he wears a too-small mustard-yellow knitted ski mask stretched tight; the two eye holes have slipped slightly sideways, so the cream eye marks peek out at the edges, and the mouth hole sits crooked. He holds the empty black sports bag in his left hand and pushes his right jacket pocket forward toward her.

Inside the narrow petrol-station shop at night: a worn wooden sales counter with an old cash register, a small red alarm button on the counter edge, snack racks of chip bags in plain unlabelled colored packets, a softly glowing drinks fridge, amber ceiling light and plum shadows; dark rainy windows behind.

Portrait 9:16 over-the-shoulder shot: the cashier's shoulder and glasses in the lower-left foreground, Kurt half body behind the counter in the upper middle, his pocket clearly readable at frame center. One single image.

No text, letters, signage words, logos, captions or watermark anywhere. No extra limbs, no disconnected head or neck, no realistic fingers, no open speaking mouth, no speech bubbles. No real weapon anywhere.
```

**Bewegungs-Prompt**
```text
Kurt jabs his pocket forward menacingly; his single black index finger pokes straight out through a hole in the pocket fabric, clearly just a finger. He freezes. The cashier slowly raises one eyebrow behind her glasses and does nothing else. Gentle push-in on the finger. Both non-speaking, mouths still. Fridge hum only. No narration, no text.
```

*Erzählung (nur im Schnitt):* „Seine Waffe? Ein Finger. Und die Tasche hatte ein Loch.“ · *Ton:* Kühlschrankbrummen, Stoff-Reißen beim Finger, kurzes Stille-Loch

### Einstellung 5 · 0:19–0:25

**Anhängen:** `referenzen/cafe-face-and-light.jpg` (Stil) + Charakterbild Kurt + Charakterbild Kassiererin (Identität)
**Clip-Einstellungen:** Veo 3.1 Fast · 9:16 · 8 s · Startbild = dieses Bild · verwendeter Bereich: Clip 5 · 1–7 s

**Startbild-Prompt**
```text
Two-dimensional A6 illustration: compact matte-black round heads connected by short black necks, small cream-white eye marks and a compact cream line mouth, simplified black mitten-like hands and thin black stick limbs, angular drawn contours and restrained cel shading. Warm amber light falls into deep plum shadows in a layered full-color illustrated setting. Not a glossy 3D toy, not a photoreal person.

An older cashier drawn as a stick figure: compact matte-black round head, short black neck, small cream-white eye marks behind thick round cream-rimmed glasses, compact cream line mouth, a small grey hair bun on top of the head, simplified black hands and limbs. She wears a petrol-teal store vest over a light grey shirt. Calm, her right index finger resting on the small red alarm button at the counter edge. Opposite her, Kurt, an adult man drawn as a lanky stick figure: compact matte-black round head, short connected black neck, small cream-white eye marks, compact cream line mouth, simplified black hands and thin black stick limbs. He wears an olive-green bomber jacket with ribbed cuffs and a front zip, dark charcoal trousers and black sneakers. Over his round black head he wears a too-small mustard-yellow knitted ski mask stretched tight; the two eye holes have slipped slightly sideways, so the cream eye marks peek out at the edges, and the mouth hole sits crooked. His finger still sticks out of the pocket hole; the empty sports bag lies on the counter.

Inside the narrow petrol-station shop at night: a worn wooden sales counter with an old cash register, a small red alarm button on the counter edge, snack racks of chip bags in plain unlabelled colored packets, a softly glowing drinks fridge, amber ceiling light and plum shadows; dark rainy windows behind.

Portrait 9:16 reverse shot from behind Kurt's shoulder: the cashier facing camera in the upper middle, her hand on the red button clearly visible; the snack rack at the right edge within Kurt's reach. One single image.

No text, letters, signage words, logos, captions or watermark anywhere. No extra limbs, no disconnected head or neck, no realistic fingers, no open speaking mouth, no speech bubbles. No real weapon anywhere.
```

**Bewegungs-Prompt**
```text
The cashier calmly presses the red button with one finger. Kurt flinches, panics, grabs one bag of chips from the rack beside him and sprints out of frame to the left, leaving his sports bag on the counter. The cashier stays perfectly still. Quick handheld follow. Non-speaking, mouths still. Button click, chip-bag rustle. No narration, no text.
```

*Erzählung (nur im Schnitt):* „Panik. Kurt schnappte sich die Beute – Paprikachips – und rannte.“ · *Ton:* Knopf-Klick, Chipstüte raschelt, Türgong, schnelle Schritte

### Einstellung 6 · 0:25–0:30

**Anhängen:** `referenzen/shop-full-body.jpg` (Stil) + Charakterbild Kurt (Identität)
**Clip-Einstellungen:** Veo 3.1 Fast · 9:16 · 8 s · Startbild = dieses Bild · verwendeter Bereich: Clip 6 · 2–7 s

**Startbild-Prompt**
```text
Two-dimensional A6 illustration: compact matte-black round heads connected by short black necks, small cream-white eye marks and a compact cream line mouth, simplified black mitten-like hands and thin black stick limbs, angular drawn contours and restrained cel shading. Warm amber light falls into deep plum shadows in a layered full-color illustrated setting. Not a glossy 3D toy, not a photoreal person.

Kurt, an adult man drawn as a lanky stick figure: compact matte-black round head, short connected black neck, small cream-white eye marks, compact cream line mouth, simplified black hands and thin black stick limbs. He wears an olive-green bomber jacket with ribbed cuffs and a front zip, dark charcoal trousers and black sneakers. Over his round black head he wears a too-small mustard-yellow knitted ski mask stretched tight; the two eye holes have slipped slightly sideways, so the cream eye marks peek out at the edges, and the mouth hole sits crooked. Seen from behind and slightly to the side, he stands still holding one bag of chips in his right hand, shoulders dropped.

A small, lonely roadside petrol station at night in light rain: a flat canopy with warm amber lights, two old fuel pumps, a small glass-fronted shop with an automatic sliding glass door, wet asphalt reflecting amber light, deep plum night sky. His dented dark-red 1990s hatchback, empty, with red tail lights glowing, sits a little ahead of him on the slight downhill exit road.

Portrait 9:16 wide shot: Kurt small in the lower-middle foreground, full body, the empty car beyond him on the road leading into the plum darkness, the amber canopy at the top. One single image.

No text, letters, signage words, logos, captions or watermark anywhere. No extra limbs, no disconnected head or neck, no realistic fingers, no open speaking mouth, no speech bubbles. The car must be empty, nobody in the driver's seat.
```

**Bewegungs-Prompt**
```text
The empty red hatchback slowly rolls away down the road on its own, tail lights shrinking into the dark. Kurt watches, motionless, then his chip bag droops in his hand. A flickering blue light begins to wash over him from off-screen. Camera static. Silent, non-speaking actor. Tyres on gravel, distant siren rising. No narration, no text.
```

*Erzählung (nur im Schnitt):* „Nur der Fluchtwagen … war schon geflüchtet.“ · *Ton:* Reifen rollen über Kies, Sirene schwillt an, Regen

---

## C · Erzählstimme

**Stimme:** Gemini TTS · Puck · Deutsch · eine durchgehende Aufnahme
**Regie:** neugierig, erzählend, mit leichtem Augenzwinkern; klar artikuliert, nicht gehetzt. Kleine Spannungspause vor „sah das anders“ und vor „war schon geflüchtet“; die Pointe ruhig und trocken. Kein Werbesprecher, kein Flüstern, kein Knurren.

```text
Kurt hatte alles geplant. Maske. Tasche. Fluchtwagen mit laufendem Motor.
Er übte seinen gefährlichsten Blick. Dreimal.
Dann ging es los. Die Tür … sah das anders.
Seine Waffe? Ein Finger. Und die Tasche hatte ein Loch.
Panik. Kurt schnappte sich die Beute – Paprikachips – und rannte.
Nur der Fluchtwagen … war schon geflüchtet.
```

Der Schnitt richtet sich nach der echten Sprachaufnahme, nicht nach den Clip-Längen. Die Stimme wird nicht beschleunigt, um auf genau 30 s zu kommen; die Bildbereiche werden angepasst.

## D · Ton, Titel, Untertitel

- **Geräusche** (zur jeweiligen Aktion): Motor-Leerlauf + Regen → Blinker → Schritte + Glas-BONK → Kühlschrankbrummen + Stoffriss → Knopf-Klick + Chipstüte + Türgong → rollende Reifen + anschwellende Sirene.
- **Musik:** optional, höchstens ein leiser, tiefer Noir-Bass-Puls; die Stimme bleibt immer im Vordergrund. Lautheit etwa −16 LUFS, Spitzen ≤ −1 dBTP.
- **Titel oben links, reinweiß, die ganze Zeit sichtbar:** Zeile 1 „DER PERFEKTE“ (DIN Condensed Bold), Zeile 2 „PLAN“ (Impact, größer), mit schmaler weißer Linie davor.
- **Untertitel:** Großbuchstaben, Impact, cremeweiß mit schwarzer Kontur; das gerade gesprochene Wort bernsteinfarben. Unten mittig, eine bis zwei Zeilen, nach Sinn getrennt:

| Untertitel |
|---|
| KURT HATTE ALLES GEPLANT. |
| MASKE. TASCHE. |
| FLUCHTWAGEN MIT LAUFENDEM MOTOR. |
| ER ÜBTE SEINEN GEFÄHRLICHSTEN BLICK. |
| DREIMAL. |
| DANN GING ES LOS. |
| DIE TÜR … SAH DAS ANDERS. |
| SEINE WAFFE? EIN FINGER. |
| UND DIE TASCHE HATTE EIN LOCH. |
| PANIK. |
| KURT SCHNAPPTE SICH DIE BEUTE – |
| PAPRIKACHIPS – UND RANNTE. |
| NUR DER FLUCHTWAGEN … |
| WAR SCHON GEFLÜCHTET. |

Die Zeiten für die Untertitel kommen aus der fertigen Sprachaufnahme. Untertitel und Titel werden erst im Schnitt eingefügt, nie in die Bilder generiert.

## E · Kontinuität (bei jedem Bild prüfen)

- Kurt: olivgrüne Bomberjacke, anthrazit Hose, schwarze Sneaker; ab Einstellung 2 durchgehend die zu kleine, senfgelbe Maske mit verrutschten Augenlöchern.
- Sporttasche: Beifahrersitz (1) → linke Hand (3, 4) → bleibt auf dem Tresen liegen (5) → fehlt in (6).
- Finger: steckt ab Einstellung 4 durch das Loch in der rechten Tasche.
- Chipstüte: erst ab Einstellung 5 in Kurts Hand.
- Auto: dunkelrotes, verbeultes 90er-Kompaktauto, Motor läuft; in Einstellung 6 leer.
- Keine echte Waffe in irgendeinem Bild; niemand spricht im Bild.
