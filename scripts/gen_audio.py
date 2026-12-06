"""Génère les MP3 manquants avec les voix neuronales Microsoft (edge-tts) et écrit audio/manifest.js.
Usage : python scripts/gen_audio.py liste.json"""
import asyncio, json, os, sys
import edge_tts

ROOT = os.path.join(os.path.dirname(__file__), "..")
AUDIO = os.path.join(ROOT, "audio")
items = json.load(open(sys.argv[1], encoding="utf-8"))
index_path = os.path.join(AUDIO, "index.json")   # id -> voix + texte, pour régénérer si le texte change
old = json.load(open(index_path, encoding="utf-8")) if os.path.exists(index_path) else {}

async def gen(it):
    path = os.path.join(AUDIO, f"{it['id']}.mp3")
    sig = {"voice": it["voice"], "text": it["text"]}
    if os.path.exists(path) and os.path.getsize(path) > 0 and old.get(it["id"]) == sig:
        return True
    for attempt in range(4):
        try:
            await edge_tts.Communicate(it["text"], it["voice"], rate="-10%").save(path)
            if os.path.getsize(path) > 0:
                print("ok", it["id"], it["text"]); return True
        except Exception as e:
            print("retry", it["id"], e); await asyncio.sleep(2 + attempt * 3)
    print("FAILED", it["id"], it["text"]); return False

async def main():
    os.makedirs(AUDIO, exist_ok=True)
    sem = asyncio.Semaphore(4)
    async def run(it):
        async with sem: return await gen(it)
    res = await asyncio.gather(*(run(it) for it in items))
    good = [it for it, r in zip(items, res) if r]
    keep = {it["id"] for it in good}
    for f in os.listdir(AUDIO):   # supprime les audios qui ne servent plus
        if f.endswith(".mp3") and f[:-4] not in {it["id"] for it in items}:
            os.remove(os.path.join(AUDIO, f))
    json.dump({it["id"]: {"voice": it["voice"], "text": it["text"]} for it in good}, open(index_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    open(os.path.join(AUDIO, "manifest.js"), "w").write("window.AUDIO_FILES = " + json.dumps(sorted(keep)) + ";\n")
    print(f"{len(good)}/{len(items)} audios")
    if len(good) < len(items): sys.exit(1)

asyncio.run(main())
