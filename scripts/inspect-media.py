import json

with open("backup/renaissance/content-snapshot.json", "r", encoding="utf-8") as f:
    data = json.load(f)

edition = data["routes/($locale).editions.winter2026"]
sidekick = edition["collections"][0]
print("Sidekick handle:", sidekick.get("handle"))
for k in sidekick.keys():
    v = sidekick[k]
    if isinstance(v, (str, int, float, bool)):
        print(f"  {k}: {v}")

print("\nSidekick products:")
for p in sidekick.get("products", []):
    print("Product:", p.get("title"), p.get("handle"), p.get("id"))
    for k, v in p.items():
        if any(w in k.lower() for w in ["video", "media", "image", "youtube", "asset", "scene", "thumbnail"]):
            print(f"  {k}: {v}")

print("\nSidekick background / custom assets:")
for k in ["backgroundAssets", "backgroundAssetsMedium", "backgroundCustomAssets", "fallbackImage", "image"]:
    print(k, sidekick.get(k))

print("\nEdition youtubeVideos:")
print(json.dumps(edition.get("youtubeVideos", {}), indent=2))
