# Makes the voice clips listed in clips.csv with ElevenLabs. Run by the GitHub Action (voices.yml).
# Env: ELEVENLABS_API_KEY (secret), ONLY = all|nl_f|nl_m|en_f|en_m, IDS = comma list of clip ids (empty = all), DRY=1 to only list.
import csv, json, os, shutil, subprocess, sys, urllib.request, urllib.error
VOICES = {"nl_f": ("nl", "D6MRWCKoavI2xUJXmaCb"),   # Jennifer
          "nl_m": ("nl", "vjeU1L5RIGPyrwuboFwz"),   # Remko
          "en_f": ("en", "fnyyj2MZuLPiVJWZA0ER"),   # Rebecca
          "en_m": ("en", "3IiMCW5qjo1cwfL6MO6Q")}   # Alvin
MODELS = [os.environ.get("MODEL") or "eleven_v4", "eleven_multilingual_v2"]
only = os.environ.get("ONLY") or "all"
ids = {x for x in (os.environ.get("IDS") or "").replace(" ", "").split(",") if x}
if "all" in ids: ids = set()                  # "all" or empty = every clip
print("voice:", only, "| clips:", ", ".join(sorted(ids)) or "all", flush=True)
dry, key = os.environ.get("DRY"), os.environ.get("ELEVENLABS_API_KEY")
if not dry and not key: sys.exit("ELEVENLABS_API_KEY is missing (add it as a repository secret)")
rows = list(csv.DictReader(open("clips.csv", encoding="utf-8")))

def speak(text, vid):
    err = ""
    for m in MODELS:
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_64",
            data=json.dumps({"text": text, "model_id": m, "seed": 42}).encode(),
            headers={"xi-api-key": key, "Content-Type": "application/json"})
        try: return urllib.request.urlopen(req, timeout=120).read()
        except urllib.error.HTTPError as e:
            err = f"{m}: HTTP {e.code} {e.read()[:300]!r}"
            if e.code in (401, 402, 403, 429): sys.exit("stopped: " + err)   # key, quota or limit problem
            print("trying fallback model after:", err)
    sys.exit("failed: " + err)

def norm(p):   # same loudness for every clip, plus 0.3 s of silence at the end
    if not shutil.which("ffmpeg"): return
    t = p + ".tmp.mp3"
    if subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", p, "-af",
                       "loudnorm=I=-18:TP=-2:LRA=7,apad=pad_dur=0.3", "-b:a", "64k", t]).returncode == 0:
        os.replace(t, p)

n = skipped = 0
for vk, (lang, vid) in VOICES.items():
    if only not in ("all", vk): continue
    for r in rows:
        if ids and r["id"] not in ids: continue
        out = f"audio/{vk}/{r['id']}.mp3"
        if os.path.exists(out): skipped += 1; continue   # never spends credits twice
        print("DRY" if dry else "make", out)
        if dry: continue
        os.makedirs(os.path.dirname(out), exist_ok=True)
        open(out, "wb").write(speak(r[lang], vid)); norm(out); n += 1
print("done,", n, "new clips,", skipped, "already existed")
