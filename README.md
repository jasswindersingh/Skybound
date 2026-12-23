# Vellunori

A mobile-friendly HTML5 platformer with ten stages, temporary flower platforms and a three-phase boss.

![Morning Meadow gameplay](docs/gameplay.png)

## Play

Open index.html in a browser, or run **node build.cjs** and open Vellunori.html for an offline copy. Run `npm run dev` for a localhost preview of the public edition. Landscape gives the longest view ahead.

## Controls and goals

Use the arrows to move and the yellow button to jump. From stage 2, jump again in midair and land on the pink flower to jump once more before it fades. Dash unlocks at stage 4. On desktop use A/D, Space, K, P and R. Stomp enemies from above. Collect every gem and beat the time goal for three stars. Time goals are 1.8 seconds per island or 18 seconds for the boss. Saves are local to each browser and address.

## Artwork and audio

The game uses Canvas 2D and Web Audio. Canvas draws the artwork. The local edition includes the 32-second AI-generated instrumental Skyride. The public edition uses only gameplay effects. Music starts after interaction. Options lets you toggle music and effects separately and view the controls. The timer starts on first movement, jump or dash. Scarf colors change automatically at 5, 15 and 25 stars. The downloaded Lilita One and Nunito fonts have licenses in assets. Edit routes in game.js to tune stages. Each number is elevation, a suffix selects a mechanic and a colon adds gap width.

## Publishing

Run `npm run build` and upload only `dist/index.html` to an HTTPS static host. It embeds the game, both fonts and their license notices. Do not serve the repository root. Rebuild after any code edits so the script hash matches. Saves remain on the same origin and browser. Moving domains or changing from a local file to a website starts a separate save.

## Development

Use npm ci after copying the source to another PC. npm run build produces Vellunori.html and the dist folder for static hosting. npm test uses installed Microsoft Edge and Playwright against the single file after automatically rebuilding. The test plays level one and simulates later exits and boss hits. It also checks music playback and pausing, flower jumps, checkpoint respawn and dash cooldown, and writes preview.png, stage.png and levels.png.

## Shared plays

HTTPS games read a public CountAPI total on load, when returning to the tab and once per visible minute. The first gameplay input after Play, Continue or selecting a level adds one. Level transitions and retries do not add plays. Offline copies do not contact the service. No registration is required. The counter provider receives normal network metadata such as IP address, with no player details or credentials sent by the game. The public count is approximate and cannot verify unique players. Play continues if it is unavailable.
