// merumaru site script: visitor stats, hit counter, cursor sparkles

// GoatCounter code, e.g. "merumaru" for merumaru.goatcounter.com
var GOATCOUNTER = "merumaru";

(function () {
    var path = location.pathname.replace(/index\.html$/, "") || "/";
    var counter = document.querySelector(".hit-counter[data-live]");

    if (GOATCOUNTER && location.protocol.indexOf("http") === 0) {
        var base = "https://" + GOATCOUNTER + ".goatcounter.com";

        // image pixel instead of count.js, Neocities free blocks script requests to other sites
        var px = new Image();
        px.src = base + "/count?p=" + encodeURIComponent(path) +
            "&t=" + encodeURIComponent(document.title) +
            "&r=" + encodeURIComponent(document.referrer) +
            "&s=" + screen.width + "&rnd=" + Math.random().toString(36).slice(2);

        if (counter) {
            fetch(base + "/counter/TOTAL.json")
                .then(function (r) { return r.json(); })
                .then(function (d) {
                    counter.textContent = String(d.count).replace(/\D/g, "").padStart(6, "0");
                })
                .catch(function () {
                    counter.innerHTML = '<img alt="visitors" src="' + base + '/counter/TOTAL.svg?no_branding=1">';
                });
        }
    } else if (counter) {
        counter.textContent = "------";
    }

    // sparkles, mouse only
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(pointer: fine)").matches) return;
    var last = 0, glyphs = ["✦", "✧", "⋆", "★"];
    document.addEventListener("mousemove", function (e) {
        var now = Date.now();
        if (now - last < 45) return;
        last = now;
        var s = document.createElement("span");
        s.className = "spark";
        s.textContent = glyphs[(Math.random() * glyphs.length) | 0];
        s.style.left = e.clientX + 6 + "px";
        s.style.top = e.clientY + 6 + "px";
        if (Math.random() < 0.3) s.style.color = "#00ccff";
        document.body.appendChild(s);
        setTimeout(function () { s.remove(); }, 800);
    });
})();
