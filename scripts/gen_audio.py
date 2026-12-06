"""Génère les MP3 avec les voix neuronales Microsoft (edge-tts) et écrit audio/manifest.js.
Usage : python scripts/gen_audio.py liste.json

Problème réglé ici : en fin de phrase, la voix applique la pause arabe (waqf) et n'articule
pas la dernière consonne « explosive » (ت ب د ك ق ط ج ض) : on ne l'entend pas.
Solution : on fait dire un mot de plus (« يَا ») pour que la consonne soit vraiment prononcée,
puis on coupe l'audio juste après l'explosion de la consonne, avant le mot ajouté.
"""
import asyncio, json, os, subprocess, sys
import numpy as np
import edge_tts

METHOD = "v2-release"
ROOT = os.path.join(os.path.dirname(__file__), "..")
AUDIO = os.path.join(ROOT, "audio")
SR = 24000
MARKS = "".join(chr(c) for c in range(0x064B, 0x0653)) + "ٰ"
STOPS = set("تبدكقطجضءأ")
EXTRA = "يَا"

def last_letter(text):
    t = text.rstrip(" .،؟?!…" + MARKS)
    return t[-1] if t else ""

def with_final_sukun(text):
    """Remplace la voyelle finale éventuelle par un soukoun (ex. خَلَدَ → خَلَدْ, عَبْدٌ → عَبْدْ)."""
    t = text.rstrip(" .،؟?!…")
    while t and t[-1] in MARKS: t = t[:-1]
    return t + "ْ"

def decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(float) / 32768

def encode(y, path):
    pcm = (np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    "-b:a", "64k", path], input=pcm, check=True)

def cut_after_release(x, extra_start):
    """Trouve l'occlusion (silence) puis l'explosion de la consonne avant le mot ajouté ; renvoie l'instant de coupe."""
    hop, win = int(.0025 * SR), int(.01 * SR)
    frames = np.array([x[i:i + win] * np.hanning(win) for i in range(0, len(x) - win, hop)])
    f = np.fft.rfftfreq(win, 1 / SR)
    S = np.abs(np.fft.rfft(frames, axis=1)) ** 2
    hi = 10 * np.log10(S[:, (f > 2500) & (f < 10000)].sum(1) + 1e-12)
    a = max(0, int((extra_start - 0.15) * SR / hop)); b = min(len(hi) - 1, int((extra_start + 0.06) * SR / hop))
    if b - a < 8: return extra_start - 0.005
    k = a + int(np.argmin(hi[a:b]))                    # cœur de l'occlusion
    floor = hi[k]
    for j in range(k + 1, b + 1):                      # explosion = remontée nette après l'occlusion
        if hi[j] - floor > 12:
            return j * hop / SR + 0.03
    return extra_start - 0.005

async def synth(text, voice, path):
    return await asyncio.wait_for(_synth(text, voice, path), timeout=45)   # jamais bloqué indéfiniment

async def _synth(text, voice, path):
    c = edge_tts.Communicate(text, voice, rate="-10%", boundary="WordBoundary")
    bounds = []
    with open(path, "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio": f.write(ch["data"])
            elif ch["type"] == "WordBoundary": bounds.append((ch["text"], ch["offset"] / 1e7))
    return bounds

async def gen(it, old):
    path = os.path.join(AUDIO, f"{it['id']}.mp3")
    sig = {"voice": it["voice"], "text": it["text"], "method": METHOD}
    if os.path.exists(path) and os.path.getsize(path) > 0 and old.get(it["id"]) == sig:
        return True
    tmp = path + ".tmp.mp3"
    for attempt in range(4):
        try:
            if last_letter(it["text"]) in STOPS:
                bounds = await synth(with_final_sukun(it["text"]) + " " + EXTRA, it["voice"], tmp)
                x = decode(tmp)
                if bounds and bounds[-1][0].strip() in (EXTRA, "يا"):
                    end = cut_after_release(x, bounds[-1][1])
                    y = x[:int(end * SR)].copy()
                    fade = int(.012 * SR); y[-fade:] *= np.linspace(1, 0, fade)
                else:                                   # pas de repère : on garde la version simple
                    await synth(it["text"], it["voice"], tmp); y = decode(tmp)
            else:
                await synth(it["text"], it["voice"], tmp); y = decode(tmp)
            y = np.concatenate([y, np.zeros(int(.5 * SR))])   # marge de silence : rien n'est coupé à la lecture
            encode(y, path); os.remove(tmp)
            print("ok", it["id"], it["text"]); return True
        except Exception as e:
            print("retry", it["id"], repr(e)); await asyncio.sleep(2 + attempt * 3)
    print("FAILED", it["id"], it["text"]); return False

async def main():
    items = json.load(open(sys.argv[1], encoding="utf-8"))
    os.makedirs(AUDIO, exist_ok=True)
    index_path = os.path.join(AUDIO, "index.json")
    old = json.load(open(index_path, encoding="utf-8")) if os.path.exists(index_path) else {}
    sem = asyncio.Semaphore(4)
    async def run(it):
        async with sem: return await gen(it, old)
    res = await asyncio.gather(*(run(it) for it in items))
    good = [it for it, r in zip(items, res) if r]
    ids = {it["id"] for it in items}
    for fn in os.listdir(AUDIO):
        if fn.endswith(".mp3") and fn[:-4] not in ids: os.remove(os.path.join(AUDIO, fn))
    json.dump({it["id"]: {"voice": it["voice"], "text": it["text"], "method": METHOD} for it in good},
              open(index_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    open(os.path.join(AUDIO, "manifest.js"), "w").write("window.AUDIO_FILES = " + json.dumps(sorted(i["id"] for i in good)) + ";\n")
    print(f"{len(good)}/{len(items)} audios")
    if len(good) < len(items): sys.exit(1)

asyncio.run(main())
