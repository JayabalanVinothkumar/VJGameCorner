/* Opening book for the move ratings: name | moves. Every position along a line counts as book. */
const OPENINGS = `King's Pawn|e4 e5 Nf3 Nc6
Italian Game|e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 a4 Ba7 h3 h6 Nbd2
Italian Game, Centre Attack|e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5
Evans Gambit|e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O Nge7
Giuoco Pianissimo|e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 O-O d6 c3 O-O
Two Knights Defence|e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2 h6 Nf3 e4 Ne5
Two Knights, Quiet|e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O Re1 d6
Fried Liver Attack|e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3
Hungarian Defence|e4 e5 Nf3 Nc6 Bc4 Be7 d4 d6
Ruy Lopez|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Na5 Bc2 c5 d4 Qc7
Ruy Lopez, Marshall|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5 exd5 Nxd5
Ruy Lopez, Berlin|e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8
Ruy Lopez, Berlin Quiet|e4 e5 Nf3 Nc6 Bb5 Nf6 d3 Bc5 c3 O-O O-O d6
Ruy Lopez, Exchange|e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O f6 d4 exd4 Nxd4 c5
Ruy Lopez, Steinitz|e4 e5 Nf3 Nc6 Bb5 d6 d4 Bd7 Nc3 Nf6
Ruy Lopez, Open|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 d4 b5 Bb3 d5 dxe5 Be6
Scotch Game|e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4
Scotch Game, Classical|e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6 c3 Nge7 Bc4
Scotch Gambit|e4 e5 Nf3 Nc6 d4 exd4 Bc4 Nf6 e5 d5 Bb5 Ne4 Nxd4 Bd7
Four Knights Game|e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O d3 d6 Bg5
Four Knights, Scotch|e4 e5 Nf3 Nc6 Nc3 Nf6 d4 exd4 Nxd4 Bb4 Nxc6 bxc6 Bd3 d5
Three Knights Game|e4 e5 Nf3 Nc6 Nc3 Bb4 Nd5
Ponziani Opening|e4 e5 Nf3 Nc6 c3 Nf6 d4 Nxe4 d5 Ne7
Petrov's Defence|e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3 Nc6 O-O Be7 c4
Petrov, Three Knights|e4 e5 Nf3 Nf6 Nc3 Nc6
Petrov, Steinitz|e4 e5 Nf3 Nf6 d4 Nxe4 Bd3 d5 Nxe5 Nd7
Philidor Defence|e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7 Bf4 O-O
Philidor, Hanham|e4 e5 Nf3 d6 d4 Nf6 Nc3 Nbd7 Bc4 Be7 O-O O-O
Latvian Gambit|e4 e5 Nf3 f5 Nxe5 Qf6
King's Gambit|e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5 Nf6
King's Gambit, Fischer|e4 e5 f4 exf4 Nf3 d6 d4 g5
King's Gambit Declined|e4 e5 f4 Bc5 Nf3 d6 c3 Nf6
Falkbeer Counter-Gambit|e4 e5 f4 d5 exd5 e4 d3 Nf6
Vienna Game|e4 e5 Nc3 Nf6 Bc4 Nc6 d3 Bb4 Bg5
Vienna Gambit|e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 Be7 d4 O-O
Vienna, Max Lange|e4 e5 Nc3 Nc6 Bc4 Nf6 d3
Bishop's Opening|e4 e5 Bc4 Nf6 d3 c6 Nf3 d5 Bb3 Bd6
Bishop's Opening, Nc6|e4 e5 Bc4 Nc6 Nf3
Centre Game|e4 e5 d4 exd4 Qxd4 Nc6 Qe3 Nf6 Nc3 Bb4
Danish Gambit|e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2 d5
Wayward Queen|e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6 Ne2 Bg7
Sicilian Defence|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3
Sicilian, Najdorf|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4 Be7 Qf3 Qc7 O-O-O Nbd7
Sicilian, Najdorf English Attack|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O O-O-O
Sicilian, Najdorf Be2|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5 Nb3 Be7 O-O O-O
Sicilian, Najdorf Bc4|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bc4 e6 Bb3 b5
Sicilian, Dragon|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 Bc4 Bd7 O-O-O
Sicilian, Classical|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Bg5 e6 Qd2 a6 O-O-O
Sicilian, Scheveningen|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6 Be2 Be7 O-O O-O
Sicilian, Sveshnikov|e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Bg5 a6 Na3 b5 Nd5
Sicilian, Accelerated Dragon|e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 Nc3 Bg7 Be3 Nf6 Bc4 O-O
Sicilian, Taimanov|e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7 Be3 a6
Sicilian, Kan|e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 Bd3 Bc5 Nb3
Sicilian, Four Knights|e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6
Sicilian, Rossolimo|e4 c5 Nf3 Nc6 Bb5 g6 O-O Bg7 Re1 e5
Sicilian, Moscow|e4 c5 Nf3 d6 Bb5+ Bd7 Bxd7+ Qxd7 O-O Nc6 c3 Nf6
Sicilian, Alapin|e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6
Sicilian, Alapin d5|e4 c5 c3 d5 exd5 Qxd5 d4 Nf6 Nf3 Bg4
Sicilian, Closed|e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6 Be3 e6
Sicilian, Grand Prix|e4 c5 Nc3 Nc6 f4 g6 Nf3 Bg7 Bc4 e6
Sicilian, Smith-Morra|e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 e6
Sicilian, Bowdler|e4 c5 Bc4 e6 Nf3 Nc6
French Defence|e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7 Bxe7 Qxe7 f4 O-O Nf3 c5
French, Winawer|e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4 Qc7
French, Tarrasch|e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6 Ne2 cxd4 cxd4 f6
French, Advance|e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4 Nbd2
French, Exchange|e4 e6 d4 d5 exd5 exd5 Nf3 Nf6 Bd3 Bd6 O-O O-O
French, Rubinstein|e4 e6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Nf3 Ngf6
French, Knight Variation|e4 e6 Nf3 d5 exd5 exd5 d4
Caro-Kann Defence|e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3
Caro-Kann, Advance|e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 Be3 Nd7 O-O
Caro-Kann, Exchange|e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4 Qb3
Caro-Kann, Panov|e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3 Be7
Caro-Kann, Two Knights|e4 c6 Nf3 d5 Nc3 Bg4 h3 Bxf3 Qxf3 e6
Caro-Kann, Fantasy|e4 c6 d4 d5 f3 dxe4 fxe4 e5 Nf3
Scandinavian Defence|e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5
Scandinavian, Qd6|e4 d5 exd5 Qxd5 Nc3 Qd6 d4 Nf6 Nf3 a6
Scandinavian, Modern|e4 d5 exd5 Nf6 d4 Nxd5 Nf3 g6 c4 Nb6
Alekhine's Defence|e4 Nf6 e5 Nd5 d4 d6 Nf3 Bg4 Be2 e6 O-O Be7
Alekhine, Four Pawns|e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 f4 dxe5 fxe5 Nc6
Pirc Defence|e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be2 O-O O-O c6
Pirc, Austrian Attack|e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 O-O Bd3 Nc6
Modern Defence|e4 g6 d4 Bg7 Nc3 d6 Be3 a6 Qd2 b5
Nimzowitsch Defence|e4 Nc6 d4 d5 e5 Bf5
Owen's Defence|e4 b6 d4 Bb7 Bd3 e6 Nf3 c5
Queen's Gambit|d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6
Queen's Gambit Declined, Bf4|d4 d5 c4 e6 Nc3 Nf6 Nf3 Be7 Bf4 O-O e3 c5
Queen's Gambit, Exchange|d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 c6 e3 Be7 Bd3 Nbd7
Tarrasch Defence|d4 d5 c4 e6 Nc3 c5 cxd5 exd5 Nf3 Nc6 g3 Nf6 Bg2 Be7
Semi-Slav Defence|d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7 Bd3 dxc4 Bxc4 b5 Bd3
Slav Defence|d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O
Slav, Exchange|d4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Nf3 Nc6 Bf4 Bf5
Queen's Gambit Accepted|d4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6
Queen's Gambit Accepted, e4|d4 d5 c4 dxc4 e4 e5 Nf3 exd4 Bxc4 Nc6
Albin Counter-Gambit|d4 d5 c4 e5 dxe5 d4 Nf3 Nc6
Chigorin Defence|d4 d5 c4 Nc6 Nf3 Bg4
London System|d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3 Bd6 Bg3 O-O Bd3
London System, Nf6|d4 Nf6 Bf4 e6 e3 c5 c3 Nc6 Nd2 d5 Ngf3 Bd6
London System, Nf3|d4 d5 Nf3 Nf6 Bf4 c5 e3 Nc6 c3 Qb6
London vs King's Indian|d4 Nf6 Bf4 g6 Nf3 Bg7 e3 O-O Be2 d6 h3
London vs King's Indian, Nc3|d4 Nf6 Bf4 g6 Nc3 d5 e3 Bg7
Colle System|d4 d5 Nf3 Nf6 e3 e6 Bd3 c5 c3 Nc6 Nbd2 Bd6 O-O O-O
Torre Attack|d4 Nf6 Nf3 e6 Bg5 c5 e3 Be7
Trompowsky Attack|d4 Nf6 Bg5 Ne4 Bf4 c5 f3 Qa5+ c3 Nf6
Veresov Opening|d4 d5 Nc3 Nf6 Bg5 Nbd7 Nf3
Jobava London|d4 d5 Nc3 Nf6 Bf4 c5 e3 cxd4 exd4 a6
Blackmar-Diemer Gambit|d4 d5 e4 dxe4 Nc3 Nf6 f3 exf3 Nxf3
Nimzo-Indian Defence|d4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5 O-O Nc6
Nimzo-Indian, Classical|d4 Nf6 c4 e6 Nc3 Bb4 Qc2 O-O a3 Bxc3+ Qxc3 b6
Queen's Indian Defence|d4 Nf6 c4 e6 Nf3 b6 g3 Ba6 b3 Bb4+ Bd2 Be7
Bogo-Indian Defence|d4 Nf6 c4 e6 Nf3 Bb4+ Bd2 Qe7
Catalan Opening|d4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O dxc4 Qc2 a6
King's Indian Defence|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7
King's Indian, Sämisch|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 e5
King's Indian, Fianchetto|d4 Nf6 c4 g6 Nf3 Bg7 g3 O-O Bg2 d6 O-O Nbd7
Grünfeld Defence|d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5 Be3
Grünfeld, Russian|d4 Nf6 c4 g6 Nc3 d5 Nf3 Bg7 Qb3 dxc4 Qxc4 O-O e4
Benoni Defence|d4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 Nf3 Bg7 Be2 O-O
Benko Gambit|d4 Nf6 c4 c5 d5 b5 cxb5 a6 bxa6 Bxa6 Nc3 d6
Budapest Gambit|d4 Nf6 c4 e5 dxe5 Ng4 Bf4 Nc6 Nf3 Bb4+
Old Indian Defence|d4 Nf6 c4 d6 Nc3 e5 Nf3 Nbd7
Dutch Defence|d4 f5 g3 Nf6 Bg2 g6 Nf3 Bg7 O-O O-O c4 d6
Dutch, Stonewall|d4 f5 c4 Nf6 g3 e6 Bg2 d5 Nf3 c6 O-O Bd6
Englund Gambit|d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+
Queen's Pawn, d6|d4 d6 e4 Nf6 Nc3
Queen's Pawn, e6|d4 e6 c4 Nf6
Queen's Pawn, Nf3|d4 Nf6 Nf3 g6 c4 Bg7 Nc3 O-O e4 d6
Queen's Pawn, Symmetrical|d4 d5 Nf3 e6 c4 Nf6 Nc3
English Opening|c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5 Bg2 Nb6
English, Symmetrical|c4 c5 Nf3 Nf6 Nc3 Nc6 g3 g6 Bg2 Bg7
English, Agincourt|c4 e6 Nf3 d5 g3 Nf6 Bg2 Be7 O-O O-O
English, Nf6|c4 Nf6 Nc3 e6 e4 d5
English, Slav|c4 c6 e4 d5 exd5 cxd5
Réti Opening|Nf3 d5 c4 e6 g3 Nf6 Bg2 Be7 O-O O-O
Réti, King's Indian Attack|Nf3 d5 g3 Nf6 Bg2 c6 O-O Bg4 d3 Nbd7
Réti, Advance|Nf3 d5 c4 d4 e3 Nc6
Réti, Nf6|Nf3 Nf6 c4 g6 g3 Bg7 Bg2 O-O
Réti, c5|Nf3 c5 e4
Bird's Opening|f4 d5 Nf3 Nf6 e3 g6 Be2 Bg7
From's Gambit|f4 e5 fxe5 d6 exd6 Bxd6 Nf3
Larsen's Opening|b3 e5 Bb2 Nc6 e3 d5 Bb5 Bd6
Larsen's Opening, d5|b3 d5 Bb2 Nf6 e3
King's Fianchetto|g3 d5 Bg2 Nf6 Nf3
King's Fianchetto, e5|g3 e5 Bg2 d5
Van Geet Opening|Nc3 d5 e4 d4 Nce2
Polish Opening|b4 e5 Bb2 Bxb4 Bxe5 Nf6
Van 't Kruijs Opening|e3 e5 d4 exd4 exd4 d5`.split('\n').map(l => l.split('|'));
if (typeof module !== 'undefined') module.exports = OPENINGS;
