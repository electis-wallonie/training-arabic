import asyncio, json, os, edge_tts
V = "ar-YE-SalehNeural"
T = {"bghyt": "مَا بَغَيْت", "fhmt": "مَا فَهِمْت", "wslt": "كُذ وَصَلْت", "mhlk": "تِكَلَّم عَلَى مَهْلَك", "hlyb": "بَغَيْت شَاهِي بِالحَلِيب", "shy": "شُكْرًا، مَا بَغَيْت شِي"}
async def main():
    os.makedirs("out2", exist_ok=True); meta = {}
    for k, t in T.items():
        for suf in ["يَا", "هَا"]:
            txt = t + " " + suf; fn = f"out2/{k}_{'ya' if suf=='يَا' else 'ha'}.mp3"
            c = edge_tts.Communicate(txt, V, rate="-10%", boundary="WordBoundary"); b = []
            with open(fn, "wb") as f:
                async for ch in c.stream():
                    if ch["type"] == "audio": f.write(ch["data"])
                    elif "Boundary" in ch["type"]: b.append([ch["text"], ch["offset"]/1e7, ch["duration"]/1e7])
            meta[fn] = {"text": txt, "bounds": b}; print(fn, b)
    json.dump(meta, open("out2/meta.json", "w"), ensure_ascii=False, indent=1)
asyncio.run(main())
