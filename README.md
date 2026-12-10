# VJ Game Corner

Pick a player, pick a game. Plain HTML, CSS and JavaScript with no build step.

| Player | Works offline | Needs internet |
|---|---|---|
| Aaradhana | Colouring Studio, Count the Animals, Find the Letter, Shape Finder, Which Has More?, What Comes Next?, Balloon Pop, Memory Match, Trace It | Find the Puppy, Puppy Puzzle |
| Aathvik | Maths Sprint, Word Scramble, Capital Quest, Rocket Rescue, Snake, 2048, Memory Lights, Four in a Row | Flag Quest, Science Quiz, Animal Quiz, Dog Detective |
| Vinoth | none yet | Flag Master, General Knowledge, History Quiz |

## Offline use

Serve the folder over HTTPS (for example GitHub Pages), open it once while online, then add it to the home screen.
`sw.js` keeps the app on the device. Bump `VERSION` in `sw.js` when files change and add any new file to `FILES`.

Online games use [dog.ceo](https://dog.ceo/dog-api/), [Flagpedia](https://flagpedia.net) and [Open Trivia DB](https://opentdb.com) (CC BY-SA 4.0).

## Adding a game

Call `App.add({ who, id, title, icon, blurb, online, start(root, c) {…} })` in a file under `js/`.
Use `c.on`, `c.wait` and `c.every` for listeners and timers so they stop when the player leaves the game.

Best scores and the mute setting are stored on the device only.
