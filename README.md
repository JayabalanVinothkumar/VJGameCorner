# VJ Game Corner

Pick a player, pick a game. Plain HTML, CSS and JavaScript with no build step.

| Player | Works offline | Needs internet |
|---|---|---|
| Aaradhana | Snowboard 3D, Learn Tamil, Tamil Tracing, Letter Bubbles, Word Train, Tamil Pairs, Frog Jump, Tamil Bazaar, Swipe & Sort, Snap!, What's Missing?, Card Battle, My Own Cards, Colouring Studio, Memory Match, Trace It, Bunny Maze, Join the Dots, Music Keys, Tic Tac Toe, Hill Climb, AR Sketch, Colouring ASMR, Flashcards, Languages, Add Them Up, Take Away, Missing Number, Jump Counting, Ten Frame, Bee Trail, Bead Threading, Sort the Buttons, Pour the Juice, Dress Up, Sticker World, Pizza Chef, Ice Cream Shop, Flower Garden, My Little Pet, Fruit Basket, Fairy Flight, Rainbow Road, Dance Party, Learn Tamil, Tamil Tracing | Puppy Puzzle, Puppy Pairs, Puppy Studio |
| Aathvik | Snowboard 3D, Maths Sprint, Word Scramble, Capital Quest, Rocket Rescue, Snake, 2048, Memory Lights, Four in a Row, Brick Breaker, Code Breaker, Tell the Time, Number Patterns, Tic Tac Toe, Hill Climb, AR Sketch, Colouring ASMR, Code Quest, Chess Puzzles, Flashcards, Languages, Learn Tamil, Tamil Tracing, Letter Bubbles, Word Train, Tamil Pairs, Frog Jump, Tamil Bazaar, Letter Machine, Tamil Word Search, Swipe & Sort, Snap!, What's Missing?, Card Battle, My Own Cards, Buzz Wire, Bullseye, Sky Tower, Beat Tap, Fruit Slicer | Flag Quest, Science Quiz, Animal Quiz, Geography Quiz, Sports Quiz, Computer Quiz, Flag Pairs, Dog Detective |
| Vinoth | Snowboard 3D, Chess, Sudoku, Minesweeper, Five Letters, Nonogram, 15 Puzzle, Tamil Expert, My Voice (recording page) | Flag Master, General Knowledge, History Quiz |

## Levels

Almost every game has levels: 105 games, more than 1,450 levels. A finished level earns one to three stars, its page is torn off the pad and the next, harder level appears. The small page in the title bar opens the calendar with all levels; each level opens when the one before it is done. The paper pad, the curling page and the tilted tiles come from [SubsCaly](https://github.com/JayabalanVinothkumar/SubsCaly).

## Tamil for the kids

Every letter and word that the kids' Tamil games say is a recording of a real person. `js/tamil-data.js` lists them (123 words, 12 vowels, 18 consonants, the recorded syllables); a new word needs a recording. The games are in `js/tamil.js` and `js/tamil-games.js`.
Kurals, proverbs, names and a few flashcards have no free recording yet and use a computer voice.
The tracing letters are ready-made outlines (`js/tamil-shapes.js`, made by `tools/make_tamil_shapes.py`). Do not measure Tamil text on a canvas: Safari returns the typing width, not the shape, and letters get cut off.
Nothing may stick out of the page at the side, not even for a moment or behind the page: iPadOS then shrinks everything.
`python3 tools/check_ipad.py` tests all of this.

## Snowboard 3D

44 levels on all three profiles: ride to the flag, stars, gates, snowmen, tricks and races against a penguin, in sunshine, snowfall, clouds, sunset and at night.
`js/snow-sim.js` holds the mountain, the physics and the level table and draws nothing, `js/snow-models.js` builds trees, rider and penguin from simple shapes, `js/snowboard.js` shows it with [three.js](https://threejs.org) (MIT, `engine/three.module.min.js`, version 0.170).
`node tools/check_snow.js` plays every level without a screen as a good, a shaky and an idle player. After changing the level table run it with `--search` and copy the line it prints into `SEED`: it picks mountains that are fair.
`art/snowboard.webp` is a picture from the game, not made by `make_covers.py`.

## My Voice and My Own Cards

**My Voice** (Vinoth's profile, `js/my-voice.js`) records the Tamil phrases that still have a computer voice: names, flashcards, Kurals, proverbs and pure Tamil words, and every letter and word if wanted. A take stops by itself, is trimmed and levelled, and is used by all games on this device at once (`Voice.own` in `js/voice.js`, database `vjgc-voice`). *Save backup* makes a normal zip with WAV files; *Load backup* reads it on another device.
**My Own Cards** (`js/flash-games.js`, database `vjgc-cards`) keeps the children's cards with photo or drawing, word and voice.
Nothing of this is uploaded or part of this repository. On iPad and iPhone the sound system must be switched to `play-and-record` before the microphone opens and back to `playback` afterwards, otherwise recording fails or everything stays quiet.

## Chess coach

Every move is rated right after it is played: Book, Brilliant, Great, Best, Excellent, Good, Inaccuracy, Miss, Mistake or Blunder. Stockfish compares the win chance after the move with the best move (`js/chess-coach.js`); `js/openings.js` holds the opening book. After a mistake an arrow shows the better move. The first seven of the twelve opponents use the small engine in `js/chess-engine.js`, the others use Stockfish.

## Keyboard

Arrow keys and Enter move around the menus, Esc goes back, and number keys answer the quizzes. Each creative game shows its own keys on larger screens.

## Offline use and updates

Serve the folder over HTTPS (for example GitHub Pages), open it once while online, then add it to the home screen.
`sw.js` keeps the app, the covers, the voice recordings and the chess engine on the device. Bump `VERSION` in `sw.js` when files change and add any new file to `FILES`; an open app then updates itself.

Online games use [dog.ceo](https://dog.ceo/dog-api/), [Flagpedia](https://flagpedia.net) and [Open Trivia DB](https://opentdb.com) (CC BY-SA 4.0).

## Adding a game

Call `App.add({ who, id, title, icon, blurb, online, levels: 12, goal: i => 'text', start(root, c) {…} })` in a file under `js/`.
`start` runs again for every level: read `c.level` (0 is the first) and finish with `c.passed(stars, title, message)` or `c.failed(title, message)`. `c.step(a, b)` gives a value between the first and the last level, `c.starsFor(mistakes)` the stars. `js/kit.js` has pickers, arrow pads, dragging and a ready-made quiz.
Use `c.on`, `c.wait`, `c.every` and `c.leave` so everything stops when the player leaves the game. Add the id to `SECTIONS` in `js/core.js` to choose its place in the menu.

**Cover:** add a scene to `tools/make_covers.py`, run it, and bump `MEDIA` in `sw.js` if an existing cover changed. Without a cover the emoji `icon` is shown.

**Join the Dots:** `python3 tools/make_dots.py <fluent-emoji-3d/assets>` turns pictures into dots.

**Voice:** `c.say('Well done!')`, `c.say('der Hund', 'de')`, or several parts: `c.say(['Which one says', ['ta', 'கா']])`. Every phrase is recorded in advance. For a new one, list it with `App.voiced.push` in the game's file and run the steps in `tools/voice`. A phrase without a recording uses the device's own voice.

Recording needs these free models from the [sherpa-onnx releases](https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models), unpacked in a working folder: Kokoro 82M v1.0 (`kokoro/`, English) and Supertonic 3 (`super/`, German, French, Spanish), plus the Tamil model of [Indic-TTS](https://github.com/AI4Bharat/Indic-TTS/releases) (`ta/`, with `coqui-tts`). Kokoro also needs `lex2.txt`, its US lexicon plus any missing words.

Levels, stars, unfinished chess games and the mute setting are stored on the device only.

## Credits

Cover artwork: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) by Microsoft (MIT). Voices: [Kokoro](https://github.com/hexgrad/kokoro) (Apache 2.0), [Supertonic](https://github.com/supertone-inc/supertonic) (OpenRAIL-M), [Indic-TTS](https://github.com/AI4Bharat/Indic-TTS) by AI4Bharat (MIT). Tamil letters and words: real speakers from Wikimedia Commons and Lingua Libre (CC BY-SA and CC0, named in [audio/CREDITS.md](audio/CREDITS.md)), collected by [kid-Learning-games](https://github.com/rajeswarandhandapani/kid-Learning-games). Fonts: Fredoka, [Baloo Thambi 2](https://github.com/EkType/Baloo2) (OFL). Chess engine: [Stockfish 10](https://github.com/niklasf/stockfish.js) (GPL-3.0, unchanged files and licence in `engine/`), running in its own worker.
