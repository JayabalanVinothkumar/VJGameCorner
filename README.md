# VJ Game Corner

Pick a player, pick a game. Plain HTML, CSS and JavaScript with no build step.

| Player | Works offline | Needs internet |
|---|---|---|
| Aaradhana | Colouring Studio, Memory Match, Trace It, Bunny Maze, Join the Dots, Music Keys, Tic Tac Toe, Hill Climb, AR Sketch, Colouring ASMR, Flashcards, Languages, Add Them Up, Take Away, Missing Number, Count by Twos, Ten Frame, Bee Trail, Bead Threading, Sort the Buttons, Pour the Juice, Dress Up, Sticker World, Pizza Chef, Ice Cream Shop, Flower Garden, My Little Pet, Fruit Basket, Fairy Flight, Rainbow Road, Dance Party, Learn Tamil, Tamil Tracing | Puppy Puzzle, Puppy Pairs, Puppy Studio |
| Aathvik | Maths Sprint, Word Scramble, Capital Quest, Rocket Rescue, Snake, 2048, Memory Lights, Four in a Row, Brick Breaker, Code Breaker, Tell the Time, Number Patterns, Tic Tac Toe, Hill Climb, AR Sketch, Colouring ASMR, Code Quest, Chess Puzzles, Flashcards, Languages, Learn Tamil, Tamil Tracing, Buzz Wire, Bullseye, Sky Tower, Beat Tap, Fruit Slicer | Flag Quest, Science Quiz, Animal Quiz, Geography Quiz, Sports Quiz, Computer Quiz, Flag Pairs, Dog Detective |
| Vinoth | Chess, Sudoku, Minesweeper, Five Letters, Nonogram, 15 Puzzle, Tamil Expert | Flag Master, General Knowledge, History Quiz |

## Keyboard

Arrow keys and Enter move around the menus, Esc goes back, and number keys answer the quizzes. Each creative game shows its own keys on larger screens.

## Offline use and updates

Serve the folder over HTTPS (for example GitHub Pages), open it once while online, then add it to the home screen.
`sw.js` keeps the app, the covers and the voice recordings on the device. Bump `VERSION` in `sw.js` when files change and add any new file to `FILES`; an open app then updates itself.

Online games use [dog.ceo](https://dog.ceo/dog-api/), [Flagpedia](https://flagpedia.net) and [Open Trivia DB](https://opentdb.com) (CC BY-SA 4.0).

## Adding a game

Call `App.add({ who, id, title, icon, blurb, online, start(root, c) {…} })` in a file under `js/`.
Use `c.on`, `c.wait`, `c.every` and `c.leave` so everything stops when the player leaves the game. Add the id to `SECTIONS` in `js/core.js` to choose its place in the menu.

**Cover:** add a scene to `tools/make_covers.py`, run it, and bump `MEDIA` in `sw.js` if an existing cover changed. Without a cover the emoji `icon` is shown.

**Voice:** `c.say('Well done!')`, `c.say('der Hund', 'de')`, or several parts: `c.say(['Which one says', ['ta', 'கா']])`. Every phrase is recorded in advance. For a new one, add it to `tools/voice/lines.js` (or list it with `App.voiced.push`) and run the steps in `tools/voice`. A phrase without a recording uses the device's own voice.

Recording needs these free models from the [sherpa-onnx releases](https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models), unpacked in a working folder: Kokoro 82M v1.0 (`kokoro/`, English) and Supertonic 3 (`super/`, German, French, Spanish), plus the Tamil model of [Indic-TTS](https://github.com/AI4Bharat/Indic-TTS/releases) (`ta/`, with `coqui-tts`). Kokoro also needs `lex2.txt`, its US lexicon plus any missing words.

Best scores, unfinished chess games and the mute setting are stored on the device only.

## Credits

Cover artwork: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) by Microsoft (MIT). Voices: [Kokoro](https://github.com/hexgrad/kokoro) (Apache 2.0), [Supertonic](https://github.com/supertone-inc/supertonic) (OpenRAIL-M), [Indic-TTS](https://github.com/AI4Bharat/Indic-TTS) by AI4Bharat (MIT). Font: Fredoka (OFL).
