// videos.json (updated by the video bot) merged with the live channel feed, newest first
var MERUMARU_CHANNEL_ID = "UCIuk8h-RNk9g_8J-X0Mp1vA";

function cleanTitle(t) {
    var s = (t || "").replace(/#[^\s#]+/g, "").replace(/\s+/g, " ").trim();
    return s || "untitled";
}

function mergeVideos(a, b) {
    var map = {};
    a.concat(b).forEach(function (v) {
        if (!v || !v.id) return;
        var old = map[v.id] || {};
        map[v.id] = {
            id: v.id,
            title: v.title || old.title || "",
            date: v.date || old.date || ""
        };
    });
    return Object.keys(map).map(function (k) { return map[k]; })
        .sort(function (x, y) { return (y.date || "").localeCompare(x.date || ""); });
}

function parseFeed(xml) {
    var doc = new DOMParser().parseFromString(xml, "text/xml");
    var entries = doc.getElementsByTagName("entry");
    var out = [];
    for (var i = 0; i < entries.length; i++) {
        var e = entries[i];
        var idEl = e.getElementsByTagName("yt:videoId")[0] || e.getElementsByTagName("videoId")[0];
        if (!idEl) continue;
        var t = e.getElementsByTagName("title")[0];
        var p = e.getElementsByTagName("published")[0];
        out.push({ id: idEl.textContent.trim(), title: t ? t.textContent.trim() : "", date: p ? p.textContent.trim() : "" });
    }
    return out;
}

async function loadSavedVideos() {
    try {
        var res = await fetch("videos.json", { cache: "no-cache" });
        if (res.ok) return await res.json();
    } catch (e) {}
    return [];
}

async function loadLiveVideos() {
    var feed = "https://www.youtube.com/feeds/videos.xml?channel_id=" + MERUMARU_CHANNEL_ID;
    var proxies = [
        "https://api.allorigins.win/raw?url=" + encodeURIComponent(feed),
        "https://corsproxy.io/?" + encodeURIComponent(feed)
    ];
    for (var i = 0; i < proxies.length; i++) {
        try {
            var res = await fetch(proxies[i]);
            if (!res.ok) continue;
            var items = parseFeed(await res.text());
            if (items.length) return items;
        } catch (e) {}
    }
    return [];
}

// onUpdate(list, source): once with the saved list, again if the live feed has more
async function loadMerumaruVideos(onUpdate) {
    var saved = mergeVideos(await loadSavedVideos(), []);
    onUpdate(saved, "saved");
    var live = await loadLiveVideos();
    if (live.length) {
        var merged = mergeVideos(saved, live);
        onUpdate(merged, "live");
    }
}
