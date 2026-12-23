# Skybound • Bloom Runner

A mobile-friendly HTML5 platformer with ten stages, temporary flower platforms and a three-phase boss.

![Morning Meadow gameplay](docs/gameplay.png)

## Play

Open index.html in a browser, or run **node build.cjs** and open Skybound.html for an offline copy. For phone testing on the same trusted Wi-Fi, run npm run dev on the PC and open the Network URL printed by Vite on the phone. Landscape gives the longest view ahead.

## Controls and goals

Use the arrows to move and the yellow button to jump. From stage 2, jump again in midair and land on the pink flower to jump once more before it fades. Dash unlocks at stage 4. On desktop use A/D, Space, K, P and R. Stomp enemies from above. Collect every gem and beat the time goal for three stars. Time goals are 1.8 seconds per island or 18 seconds for the boss. Saves are local to each browser and address.

## Artwork and audio

The game uses Canvas 2D and Web Audio. Canvas draws the artwork. Sound generated the original 32-second instrumental Skyride, embedded as MP3. Music starts after interaction. Options lets you toggle music and effects separately and view the controls. The timer starts on first movement, jump or dash. Scarf colors change automatically at 5, 15 and 25 stars. The downloaded Lilita One and Nunito fonts have licenses in assets. Edit routes in game.js to tune stages. Each number is elevation, a suffix selects a mechanic and a colon adds gap width.

## Development

Use npm ci after copying the source to another PC. npm run build produces Skybound.html and the dist folder for static hosting. npm test uses installed Microsoft Edge and Playwright against the single file after automatically rebuilding. The test plays level one and simulates later exits and boss hits. It also checks music playback and pausing, flower jumps, checkpoint respawn and dash cooldown, and writes preview.png, stage.png and levels.png.
