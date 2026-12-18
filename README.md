# Scc-Art-Galery-

SCC Art Gallery highlights the three most liked drawings across browsers. Every tap adds one heart without an account.

## Run locally

With Node.js installed, run `node start.cjs` from the repository root and open [the gallery](http://localhost:4173/). No package installation is needed.

## Update the gallery

Open `/admin-dashboard.html` over HTTPS or localhost. Unlock with the private editing key and lock the dashboard when finished. The key stays in memory until reload. Keep it outside the repository. The local site uses the same live database as the public site.

Firebase Realtime Database holds the catalog, shared counters and new images. The original 19 images are static files. The dashboard converts new uploads to WebP. Hide removes a picture from the gallery, but its URL and catalog metadata remain public. Replacing a picture keeps its ID and likes.

Use `database.rules.json` for Realtime Database. The private adminSecret and changing proof are never publicly readable. Artist accounts, Firestore and the older Firebase planning documents are separate from this dashboard.
