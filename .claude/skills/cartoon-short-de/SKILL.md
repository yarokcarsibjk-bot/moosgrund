---
name: cartoon-short-de
description: Erstellt ein ~60-70 s langes, vertikales deutsches Cartoon-Story-Video (flache 2D-Figuren in einer bunten 3D-Welt, Tintenlinien, Erzählstimme, eigene Musik + Geräusche), gerendert mit three.js in Remotion, Export 1440x2560. Erprobt an „Der große Postzugraub“ (Dez. 2026). Verwenden, wenn der Nutzer ein Cartoon-Video / Short / Erklärvideo „wie der Postzugraub“ oder zu einer wahren Geschichte auf Deutsch möchte, oder /cartoon-short-de aufruft.
---

# Deutscher Cartoon-3D-Short (three.js + Remotion)

Fertiges Beispiel: **Der große Postzugraub** (65 s, 20 Einstellungen). Der komplette Code liegt in `template/`
(Bild: `template/project/src/videos/postzug/`, Ton: `template/audio/`, Stimme: `template/voice/tts.py`).
Skript mit Quellen: `example/SCRIPT_postzug.md`.

## Regeln des Nutzers
- Sprache **Deutsch**. Keine Untertitel, keine Beschriftungen im Video.
- Stimme: ein gleichmäßiger Ton. Witze sind recherchierte echte Fakten (Quellen oben in `SCRIPT.md`).
- Mix-Standard: Musik +3 dB (Sektionen ~ −10 LU zur Stimme), SFX −6 dB, Stimme unverändert, Master −15 LUFS, ≤ −1 dBTP.
- Export 2K vertikal 1440x2560.
- Nach jedem Schritt speichern. Sobald der Nutzer das Skript freigibt („Passt“): ohne weitere Fragen bis zum fertigen Video durchziehen.
- Ernste Momente (Verletzte, Opfer) ernst erzählen, ohne Gag.
- Keine Prüf-Agenten starten, außer der Nutzer verlangt es; Look-Checks selbst über Kontaktbögen.

## Ablauf
1. **Thema + Fakten.** Eine überraschende wahre Geschichte mit sichtbarer Ursache und Wirkung plus ein Alltagsvergleich
   (Postzug: „Wie bei einer Ampel: Bei Rot hält jeder“). Fakten mit Quelle oben in `SCRIPT.md`.
2. **Skript** (~2,9 deutsche Wörter/s, 55-70 s). Beats: Hook (absurder Fakt) → Setting (Jahr, Ort) → Trick/Vergleich →
   Ernst → Steigerung → Versteck → „Zum Glück … / Zum Pech …“ → Folge → Pointe mit Rückbezug. Nie beschreiben, was man sieht.
   Dem Nutzer als Tabelle zeigen und auf Freigabe warten.
3. **Arbeitsordner** `<work>/{project,audio,voice}` anlegen (Scratchpad):
   - `cp -r template/project template/audio template/voice <work>/`
   - `cd <work>/project && npm install` (Remotion 4.0.549, three 0.187, R3F 9, postprocessing 6).
4. **Stimme.** Text mit ausgeschriebenen Zahlen in `voice/text.txt`, dann in `voice/`: `python3 tts.py text.txt [voice_id] [speed]`
   → `voice.wav` (48 kHz mono) + `words.json`. ElevenLabs-Key kommt vom Proxy (Header `xi-api-key: dummy`).
   Gratis-Tarif: nur `mp3_44100_128`, nur Premade-Stimmen (George `JBFqnCBsd6RMkjVDRZzb`), 10.000 Zeichen/Monat —
   vorher `GET /v1/user/subscription` prüfen. Zu lang? Text kürzen und/oder speed bis 1.15.
   Wichtige Wortzeiten aus `words.json` notieren: alles im Bild wird darauf getimt.
5. **Shot-Plan** in `src/videos/<name>/story.ts` (Kopie von `postzug/`, Composition in `src/Root.tsx` eintragen):
   `TOTAL` = Stimme + ~1 s, `SHOTS` (id, a/b Frames, light `day|golden|night|lamp`), `XFADE`, `FLASH_AT` nach dem Hook,
   `EV` (Ereigniszeiten = Wortzeiten − 0,05…0,1 s), `CAMS` (dolly/pushK, `cut: true` für harte Schnitte), `KICKS`, `DOF`.
6. **Welt** (`world.ts`, `lights.ts`, `grade.ts`, `paint.ts`, `build.ts`): Orte als Konstanten in story.ts, weit auseinander
   (z. B. Zimmer bei [-150,0,-120]); Lichter `night` (Mond, Sterne, Grasfarbe wird nachts abgedunkelt) und `lamp` (Innenräume).
7. **Figuren** (`toon.ts`, `cast.ts`): `stage(id, t, cam)` pro Shot; `stand()`, `walk()`, `fxCard()`; Requisiten in der Hand
   über `["hold", "glove"|"battery"|"note"|"can"|"match"|"glass"|"notes"]`, Säcke über `"sack"`; Hüte inkl. `bobby`, `beanie`.
8. **Look-Checks:** `node scripts/bridge-stills.mjs out/<name>/x_ 60,140,230 0.5` (Composition per `COMP=...`), dann
   `bash scripts/sheet.sh out.jpg a.jpg b.jpg ...` und das Blatt ansehen. Je Shot ein Standbild; korrigieren, bis jeder Shot liest.
9. **Ton** (`audio/`): `music.py` (eigene Komposition, SECTIONS nach Bild), `sfx.py` (Cue-Liste mit EV-Zeiten), `python3 mix.py`
   → `audio/mix.wav` + Stems + `cues.md`. Erst nach Bild-Abnahme (Zeiten fix).
10. **Finaler Render:** `scripts/render-2k.sh <Comp> <TOTAL> out/final` (~75 min für 65 s), dann
    `ffmpeg -f concat -safe 0 -i out/final/list.txt -i ../audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart out/final/<Name>_2K.mp4`.
11. **QA:** `python3 scripts/short_qa.py <mp4> out/final/qa shots.json` (Format: `example/shots_postzug.json`).
    Gemeldete „Pops“ ansehen: geplante Schnitte und vorbeiziehende Masten sind ok.
12. **Ausliefern** per SendUserFile, kurze Zusammenfassung auf Deutsch.

## Stolperfallen in dieser Cloud-Umgebung (alle schon im Template gelöst)
- **Leere Bilder mit EffectComposer:** R3F rendert, bevor die Passes hängen. Lösung in `Postzug.tsx` (`Inner`): `delayRender`,
  3× `requestAnimationFrame`, dann `advance()` + `continueRender`; `gl.preserveDrawingBuffer = true`.
- Chromium: `/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` mit `--gl=angle` (Software-WebGL, langsam aber stabil).
- `--scale 1.3333` ergibt Höhe 2559.94 → Fehler. **`--scale=1.3333333333333333`** benutzen.
- `--concurrency` > 1 in einem Prozess → **weiße Bilder**. Deshalb 4 Prozesse mit je 1 Tab (render-2k.sh).
- Langer TEMP-Pfad → „Socket path too long“. TEMP/TMP/TMPDIR auf `/tmp/rt` setzen.
- Python braucht `pip install scipy`.
- Vertikales 9:16-Bild ist horizontal sehr schmal (~23° bei fov 40): Figuren seitlich vom Blickpunkt fallen raus —
  Kamera entlang der Laufrichtung stellen bzw. `look` auf die Figuren legen.
- Sichtlinien-Culling (`build.ts`) entfernt Häuser zwischen Kamera und `look`; `look` vor das Haus legen, nicht dahinter.
- Debug-`console.log`s vor dem finalen Render entfernen.
