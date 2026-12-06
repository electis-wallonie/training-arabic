import asyncio, json, os, edge_tts
VOICES = ["ar-YE-SalehNeural", "ar-YE-MaryamNeural"]
BASE = {"bghyt": "مَا بَغَيْت", "fhmt": "مَا فَهِمْت", "wslt": "كُذ وَصَلْت"}
def variants(t):
    nod = "".join(c for c in t if not ("ً" <= c <= "ْ"))
    return {
      "plain": t,
      "sukun": t + "ْ",
      "damma": t + "ُ",
      "nodiac": nod,
      "comma": t + "،",
      "excl": t + "!",
      "next_ya": t + " يَا",          # mot suivant → consonne relâchée, on coupera ensuite
      "next_wa": t + " وَاللّٰه",
    }
async def main():
    os.makedirs("out", exist_ok=True); meta = {}
    for v in VOICES:
        for k, t in BASE.items():
            for name, txt in variants(t).items():
                fn = f"out/{v.split('-')[2]}_{k}_{name}.mp3"
                c = edge_tts.Communicate(txt, v, rate="-10%")
                bounds = []
                with open(fn, "wb") as f:
                    async for ch in c.stream():
                        if ch["type"] == "audio": f.write(ch["data"])
                        elif ch["type"] in ("WordBoundary", "SentenceBoundary"):
                            bounds.append({"type": ch["type"], "text": ch.get("text"), "offset": ch["offset"] / 1e7, "duration": ch["duration"] / 1e7})
                meta[fn] = {"text": txt, "bounds": bounds}
                print(fn, bounds)
    json.dump(meta, open("out/meta.json", "w"), ensure_ascii=False, indent=1)
asyncio.run(main())
