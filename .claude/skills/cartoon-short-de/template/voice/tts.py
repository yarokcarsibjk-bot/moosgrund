# Sprecher über ElevenLabs (Key injiziert der Proxy, daher "dummy") -> voice.wav (48 kHz mono) + words.json (w/s/e).
# Nutzung: python3 tts.py text.txt [voice_id] [speed]
# Gratis-Tarif: nur mp3_44100_128 und Premade-Stimmen (George = JBFqnCBsd6RMkjVDRZzb). Zahlen im Text ausschreiben.
import json, subprocess, base64, sys
text = open(sys.argv[1], encoding="utf-8").read().strip()
vid = sys.argv[2] if len(sys.argv) > 2 else "JBFqnCBsd6RMkjVDRZzb"
speed = float(sys.argv[3]) if len(sys.argv) > 3 else 1.15
req = {"text": text, "model_id": "eleven_multilingual_v2", "language_code": "de",
       "voice_settings": {"stability": 0.6, "similarity_boost": 0.8, "style": 0.15, "use_speaker_boost": True, "speed": speed}}
json.dump(req, open("req.json", "w"))
r = subprocess.run(["curl", "-sS", "-X", "POST",
                    f"https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128",
                    "-H", "xi-api-key: dummy", "-H", "Content-Type: application/json", "--data-binary", "@req.json"],
                   capture_output=True, text=True)
d = json.loads(r.stdout)
if "audio_base64" not in d:
    print(r.stdout[:500]); raise SystemExit(1)
open("take.mp3", "wb").write(base64.b64decode(d["audio_base64"]))
json.dump(d["alignment"], open("take_alignment.json", "w"))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "take.mp3", "-ac", "1", "-ar", "48000", "voice.wav"], check=True)
a = d["alignment"]
words, cur, s, e = [], "", None, None
for ch, cs, ce in zip(a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]):
    if ch.isspace():
        if cur: words.append({"w": cur, "s": round(s, 3), "e": round(e, 3)})
        cur, s = "", None
        continue
    if s is None: s = cs
    cur += ch; e = ce
if cur: words.append({"w": cur, "s": round(s, 3), "e": round(e, 3)})
for w in words: w["w"] = w["w"].strip(".,:;!?\"„“")
json.dump(words, open("words.json", "w"), ensure_ascii=False, indent=0)
print("ok", len(words), "Wörter,", round(a["character_end_times_seconds"][-1], 2), "s")
