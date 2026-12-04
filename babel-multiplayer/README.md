# The Library of Babel (multiplayer)

Everyone who opens the site walks the same library, sees each other as lantern-carrying figures with name tags,
and shares every text pinned through the search bar (those books glow gold for everyone).

## Run locally
    npm install
    npm start
Open http://localhost:3000 in two browser tabs.

## Put it on GitHub
    git init
    git add .
    git commit -m "Library of Babel multiplayer"
    git branch -M main
    git remote add origin https://github.com/YOUR-NAME/library-of-babel.git
    git push -u origin main

## Deploy on Render
1. In Render choose New > Blueprint and select the GitHub repo (it reads render.yaml), or New > Web Service
   with build command `npm install` and start command `npm start`.
2. When the deploy finishes, open the `https://library-of-babel.onrender.com` style URL and send it to friends.

Notes
- The free plan sleeps after about 15 minutes idle, so the first visit can take up to a minute. Pinned searches
  live in server memory and reset when it restarts.
- WebSockets run on the same URL, so no extra setup is needed.
