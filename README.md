# Scc-Art-Galery-

SCC Art Gallery showcases member drawings and highlights the three most liked works in the current browser.

## Run locally

With Node.js installed, run `node start.cjs` from the repository root and open [the gallery](http://localhost:4173/). No package installation is needed.

## Update the gallery

Place images in `dist/assets/member-artworks/` and add entries to `dist/member-artworks.json`. Give each artwork a unique, permanent numeric ID so its likes stay associated with it.

Likes are saved in browser storage. Accounts and uploads are not connected to a live backend. The Firebase documents describe planned features.
