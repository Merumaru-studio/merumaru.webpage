"""Merge the latest uploads from the merumaru YouTube channel into videos.json.

The channel's RSS feed only lists the newest 15 uploads, so this script never
removes anything: every video it has ever seen stays in videos.json.
"""
import json
import pathlib
import urllib.request
import xml.etree.ElementTree as ET

CHANNEL_ID = "UCIuk8h-RNk9g_8J-X0Mp1vA"
FEED = f"https://www.youtube.com/feeds/videos.xml?channel_id={CHANNEL_ID}"
OUT = pathlib.Path(__file__).resolve().parent.parent / "videos.json"
NS = {
    "atom": "http://www.w3.org/2005/Atom",
    "yt": "http://www.youtube.com/xml/schemas/2015",
}


def fetch_feed():
    req = urllib.request.Request(FEED, headers={"User-Agent": "Mozilla/5.0 merumaru-site"})
    with urllib.request.urlopen(req, timeout=30) as r:
        root = ET.fromstring(r.read())
    items = []
    for e in root.findall("atom:entry", NS):
        vid = e.findtext("yt:videoId", default="", namespaces=NS).strip()
        if vid:
            items.append({
                "id": vid,
                "title": e.findtext("atom:title", default="", namespaces=NS).strip(),
                "date": e.findtext("atom:published", default="", namespaces=NS).strip(),
            })
    return items


def main():
    saved = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else []
    order = [v["id"] for v in saved]
    merged = {v["id"]: v for v in saved}
    for v in fetch_feed():
        if v["id"] not in merged:
            order.insert(0, v["id"])
        merged[v["id"]] = {**merged.get(v["id"], {}), **{k: x for k, x in v.items() if x}}
    result = [merged[i] for i in order]
    result.sort(key=lambda v: v.get("date") or "", reverse=True)
    OUT.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"{len(result)} videos in {OUT.name}")


if __name__ == "__main__":
    main()
