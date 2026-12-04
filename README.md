# Diku's 20th Birthday Surprise 🎀

Plain HTML, CSS and JavaScript. No build step, no package.json needed.

## Run locally
    cd diku-birthday
    python -m http.server 8000      # Windows: py -m http.server 8000
Open http://localhost:8000

## Deploy to Vercel
**CLI** (needs Node.js):

    cd diku-birthday
    npx vercel          # log in, accept the defaults (Framework: Other)
    npx vercel --prod   # prints your public URL

**GitHub:** push this folder to a repo (private is fine), then on vercel.com choose
Add New > Project > Import, Framework Preset "Other", leave build settings empty, Deploy.

Open the URL in a private window to confirm it loads without logging in.

## Customise
- Photos everyone sees: put files in `assets/`, list them in `js/config.js`.
- Portrait circle: replace `assets/portrait.jpg` (square).
- Song for everyone: put your licensed MP3 in `assets/` and set `music` in `js/config.js`.
- Letter text: `<template id="letterText">` in `index.html`.

Photos and MP3s uploaded through the page stay on that one device only.
The included tune is a synthesized rendering of the public-domain Happy Birthday melody.
Anyone with the link can see the photos.
