# VJ Game Corner

Pick a player, pick a game. Plain HTML, CSS and JavaScript with no build step.

| Player | Works offline | Needs internet |
|---|---|---|
| Aaradhana | Colouring Studio, Count the Animals, Find the Letter, Shape Finder, Which Has More?, What Comes Next?, Balloon Pop, Memory Match, Trace It, Shadow Match, Odd One Out, Feed the Bunny, Bunny Maze, Join the Dots, Music Keys, Tic Tac Toe, Hill Climb, AR Sketch, Colouring ASMR, Flashcards, Languages, Add Them Up, Take Away, Missing Number, Bigger Number, Dice Dots, Count by Twos, Ten Frame, Bee Trail, Bead Threading, Sort the Buttons, Bubble Wrap, Pour the Juice, Dress Up, Sticker World, Pizza Chef, Ice Cream Shop, Flower Garden, My Little Pet, Fruit Basket, Fairy Flight, Rainbow Road, Dance Party, Learn Tamil, Tamil Tracing | Find the Puppy, Puppy Puzzle, Puppy Pairs, Peekaboo Puppy, Find the Flag, Puppy Studio |
| Aathvik | Maths Sprint, Word Scramble, Capital Quest, Rocket Rescue, Snake, 2048, Memory Lights, Four in a Row, Noughts & Crosses, Whack-a-Mole, Brick Breaker, Code Breaker, Tell the Time, Number Patterns, Tic Tac Toe, Hill Climb, AR Sketch, Colouring ASMR, Code Quest, Chess Puzzles, Flashcards, Languages, Learn Tamil, Tamil Tracing, Buzz Wire, Bullseye, Sky Tower, Beat Tap, Fruit Slicer | Flag Quest, Science Quiz, Animal Quiz, Geography Quiz, Sports Quiz, Computer Quiz, Flag Pairs, Dog Detective |
| Vinoth | Chess, Sudoku, Minesweeper, Five Letters, Nonogram, 15 Puzzle, Tamil Expert | Flag Master, General Knowledge, History Quiz |

## Keyboard

Arrow keys and Enter move around the menus, Esc goes back, and number keys answer the quizzes. Each creative game shows its own keys on larger screens.

## Offline use

Serve the folder over HTTPS (for example GitHub Pages), open it once while online, then add it to the home screen.
`sw.js` keeps the app on the device. Bump `VERSION` in `sw.js` when files change and add any new file to `FILES`.

Online games use [dog.ceo](https://dog.ceo/dog-api/), [Flagpedia](https://flagpedia.net) and [Open Trivia DB](https://opentdb.com) (CC BY-SA 4.0).

## Adding a game

Call `App.add({ who, id, title, icon, blurb, online, start(root, c) {…} })` in a file under `js/`.
Use `c.on`, `c.wait` and `c.every` for listeners and timers so they stop when the player leaves the game.

Best scores and the mute setting are stored on the device only.
