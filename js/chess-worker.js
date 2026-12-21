/* Runs the chess opponent off the main thread, so the board never freezes while it thinks. */
importScripts('chess-engine.js');
onmessage = e => { const { id, state, depth, noise, history } = e.data; postMessage({ id, move: Chess.best(state, depth, noise, history) }); };
