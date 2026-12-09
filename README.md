# merumaru.webpage
Home of merumaru: portfolio and one-person studio site of Malte. Live at merumaru.com.

- **Animations** pull every upload from the YouTube channel automatically. `videos.json` is updated every 3 hours by the "Update video list" GitHub Action (it only adds, so older videos never drop off), and the page also checks the live feed in the browser.
- **Blog**: new posts go at the top of `blog.html` (copy the template comment).
- **Downloads**: big files (zips, scenes) go in a GitHub Release, not the repo. Neocities free can't host zips and GitHub caps repo files at 100 MB. Copy an `.asset` block in `downloads.html` and point its button at the release file.
- **Forum**: runs on GitHub Discussions through giscus. IDs go in the `FORUM` block in `forum.html`.
- **Visitor counter**: GoatCounter. Put the site code in `GOATCOUNTER` at the top of `site.js`.
