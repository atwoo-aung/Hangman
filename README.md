# Hangman

React and Vite word game. The source is in src. The docs directory contains the production site.

## Run locally

Use Node.js 22.12 or later. From the folder containing package.json, run these commands.

    npm ci
    npm run dev

Open the local address printed by Vite. Use npm test for game-rule tests and npm run build to refresh docs after editing the source. Use npm run preview to serve the build.

## Publish on GitHub Pages

1. Extract the ZIP. Upload the contents of Hangman to the main branch of your GitHub repository. Check that docs/index.html is directly under docs at the repository root.
2. In Settings → Pages, select Deploy from a branch. Choose main and /docs, then Save.
3. Wait for deployment. Use Visit site in Pages settings and test the URL in a new private window. Submit the published URL and the source ZIP.

## Rules

Enter a username. Guess one English letter or a word of the displayed length. A wrong answer draws one part. Six misses end the round. Each score is max(0, 26 − attempts − wrong guesses). Results and the username are stored in this browser. Logout keeps score history. Refresh starts a fresh word.

The game requests hints from https://dictionaryapi.dev/ and allows play without a hint when the service is unavailable. Hash routes #/login and #/game support static hosting.
