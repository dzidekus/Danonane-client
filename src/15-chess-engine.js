  /* Secret Chess Lounge (Engine, Premoves, Bot AI & Online Challenges) */
  const CHESS_FILES = 'abcdefgh';
  const CHESS_RANKS = '87654321';
  const CHESS_PIECE_VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
  const CHESS_START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const CHESS_TIME_CONTROLS = {
    unlimited: { label: 'Unlimited', baseMs: 0, incMs: 0 },
    '1+0': { label: '1 | 0 Bullet', baseMs: 60000, incMs: 0 },
    '3+0': { label: '3 | 0 Blitz', baseMs: 180000, incMs: 0 },
    '3+2': { label: '3 | 2 Blitz', baseMs: 180000, incMs: 2000 },
    '5+0': { label: '5 | 0 Blitz', baseMs: 300000, incMs: 0 },
    '10+0': { label: '10 | 0 Rapid', baseMs: 600000, incMs: 0 },
  };
  const CHESS_BOARD_THEMES = {
    green: { name: 'Green', light: '#eeeed2', dark: '#769656', coordLight: '#769656', coordDark: '#eeeed2' },
    walnut: { name: 'Walnut', light: '#f0d9b5', dark: '#b58863', coordLight: '#b58863', coordDark: '#f0d9b5' },
    ice: { name: 'Icy Blue', light: '#dee3e6', dark: '#8ca2ad', coordLight: '#8ca2ad', coordDark: '#dee3e6' },
    neon: { name: 'Danonane', light: '#2d2b3a', dark: 'color-mix(in srgb, var(--accent) 52%, #181622)', coordLight: '#b7b3cc', coordDark: '#eceaf8' },
  };
  // ECO-tagged opening lines compiled into a transposition-safe position map & weighted book.
  const CHESS_OPENINGS = [
    ['A00','Anderssen Opening','a3'], ['A00','Sokolsky (Polish) Opening','b4'], ['A00','Sokolsky: Outflank','b4 c6'],
    ['A00','Barnes Opening','f3'], ['A00','Grob Attack','g4'], ['A00','Van Geet Opening','Nc3'],
    ['A00',"King's Fianchetto",'g3'], ['A01','Nimzo-Larsen Attack','b3'], ['A01','Nimzo-Larsen: Modern','b3 e5'],
    ['A01','Nimzo-Larsen: Classical','b3 d5'], ['A02',"Bird's Opening",'f4'], ['A03',"Bird's: Dutch Variation",'f4 d5'],
    ['A04','Réti Opening','Nf3'], ['A05','Réti: Zukertort','Nf3 Nf6'], ['A06','Réti: Main Line','Nf3 d5'],
    ['A07',"King's Indian Attack",'Nf3 d5 g3'], ['A09','Réti Gambit','Nf3 d5 c4'], ['A10','English Opening','c4'],
    ['A13','English: Agincourt','c4 e6'], ['A15','English: Anglo-Indian','c4 Nf6'], ['A20','English: Reversed Sicilian','c4 e5'],
    ['A22','English: Two Knights','c4 e5 Nc3 Nf6'], ['A28','English: Four Knights','c4 e5 Nc3 Nf6 Nf3 Nc6'],
    ['A30','English: Symmetrical','c4 c5'], ['A40',"Queen's Pawn Game",'d4'], ['A41','Wade / Old Indian','d4 d6'],
    ['A43','Old Benoni Defense','d4 c5'], ['A45','Indian Defense','d4 Nf6'], ['A45','Trompowsky Attack','d4 Nf6 Bg5'],
    ['A46','Torre Attack','d4 Nf6 Nf3 e6 Bg5'], ['A48','London System (Indian)','d4 Nf6 Nf3 g6 Bf4'],
    ['A50','Indian Game','d4 Nf6 c4'], ['A51','Budapest Gambit','d4 Nf6 c4 e5'],
    ['A52','Budapest Gambit Accepted','d4 Nf6 c4 e5 dxe5 Ng4'], ['A53','Old Indian Defense','d4 Nf6 c4 d6'],
    ['A56','Benoni Defense','d4 Nf6 c4 c5 d5'], ['A57','Benko Gambit','d4 Nf6 c4 c5 d5 b5'],
    ['A60','Modern Benoni Defense','d4 Nf6 c4 c5 d5 e6'], ['A80','Dutch Defense','d4 f5'],
    ['A84','Dutch: Classical','d4 f5 c4 Nf6'], ['A87','Dutch: Leningrad','d4 f5 c4 Nf6 g3 g6 Bg2 Bg7'],
    ['A90','Dutch: Stonewall','d4 f5 c4 Nf6 g3 e6 Bg2 d5'],
    ['B00',"King's Pawn Game",'e4'], ['B00','St. George Defense','e4 a6'], ['B00',"Owen's Defense",'e4 b6'],
    ['B00','Nimzowitsch Defense','e4 Nc6'], ['B01','Scandinavian Defense','e4 d5'],
    ['B01','Scandinavian: Main Line','e4 d5 exd5 Qxd5 Nc3 Qa5'], ['B01','Scandinavian: Modern','e4 d5 exd5 Nf6'],
    ['B02',"Alekhine's Defense",'e4 Nf6'], ['B03',"Alekhine's: Exchange",'e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 exd6'],
    ['B03',"Alekhine's: Four Pawns",'e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 f4'], ['B06','Modern Defense','e4 g6'],
    ['B07','Pirc Defense','e4 d6 d4 Nf6 Nc3'], ['B09','Pirc: Austrian Attack','e4 d6 d4 Nf6 Nc3 g6 f4'],
    ['B10','Caro-Kann Defense','e4 c6'], ['B12','Caro-Kann: Advance','e4 c6 d4 d5 e5'],
    ['B12','Caro-Kann: Fantasy','e4 c6 d4 d5 f3'], ['B13','Caro-Kann: Exchange','e4 c6 d4 d5 exd5 cxd5'],
    ['B14','Caro-Kann: Panov-Botvinnik','e4 c6 d4 d5 exd5 cxd5 c4'],
    ['B15','Caro-Kann: Main Line','e4 c6 d4 d5 Nc3 dxe4 Nxe4'],
    ['B17','Caro-Kann: Karpov','e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7'],
    ['B18','Caro-Kann: Classical','e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5'],
    ['B20','Sicilian Defense','e4 c5'], ['B21','Sicilian: Smith-Morra Gambit','e4 c5 d4 cxd4 c3'],
    ['B22','Sicilian: Alapin','e4 c5 c3'], ['B23','Sicilian: Closed','e4 c5 Nc3'],
    ['B23','Sicilian: Grand Prix Attack','e4 c5 Nc3 Nc6 f4'], ['B27','Sicilian Defense (Nf3)','e4 c5 Nf3'],
    ['B27','Sicilian: Hyperaccelerated Dragon','e4 c5 Nf3 g6'], ['B30','Sicilian: Old / Nc6','e4 c5 Nf3 Nc6'],
    ['B30','Sicilian: Rossolimo','e4 c5 Nf3 Nc6 Bb5'], ['B32','Sicilian: Open (Nc6)','e4 c5 Nf3 Nc6 d4'],
    ['B33','Sicilian: Sveshnikov','e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5'],
    ['B35','Sicilian: Accelerated Dragon','e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6'],
    ['B40','Sicilian: French Variation','e4 c5 Nf3 e6'], ['B40','Sicilian: Open (e6)','e4 c5 Nf3 e6 d4'],
    ['B41','Sicilian: Kan','e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6'],
    ['B46','Sicilian: Taimanov','e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6'],
    ['B50','Sicilian: Modern / d6','e4 c5 Nf3 d6'], ['B50','Sicilian: Open (d6)','e4 c5 Nf3 d6 d4'],
    ['B51','Sicilian: Moscow','e4 c5 Nf3 d6 Bb5+'],
    ['B56','Sicilian: Classical','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6'],
    ['B70','Sicilian: Dragon','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6'],
    ['B80','Sicilian: Scheveningen','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6'],
    ['B90','Sicilian: Najdorf','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6'],
    ['C00','French Defense','e4 e6'], ['C01','French: Exchange','e4 e6 d4 d5 exd5 exd5'],
    ['C02','French: Advance','e4 e6 d4 d5 e5'], ['C03','French: Tarrasch','e4 e6 d4 d5 Nd2'],
    ['C11','French: Classical','e4 e6 d4 d5 Nc3 Nf6'], ['C15','French: Winawer','e4 e6 d4 d5 Nc3 Bb4'],
    ['C20',"King's Pawn: Open Game",'e4 e5'], ['C20','Bongcloud Attack','e4 e5 Ke2'],
    ['C21','Center Game','e4 e5 d4 exd4'], ['C21','Danish Gambit','e4 e5 d4 exd4 c3'],
    ['C23',"Bishop's Opening",'e4 e5 Bc4'], ['C25','Vienna Game','e4 e5 Nc3'],
    ['C29','Vienna Gambit','e4 e5 Nc3 Nf6 f4'], ['C30',"King's Gambit",'e4 e5 f4'],
    ['C30',"King's Gambit Declined",'e4 e5 f4 Bc5'], ['C33',"King's Gambit Accepted",'e4 e5 f4 exf4'],
    ['C40',"King's Knight Opening",'e4 e5 Nf3'], ['C41','Philidor Defense','e4 e5 Nf3 d6'],
    ['C42',"Petrov's Defense",'e4 e5 Nf3 Nf6'], ['C42',"Petrov's: Stafford Gambit",'e4 e5 Nf3 Nf6 Nxe5 Nc6'],
    ['C44',"King's Knight Opening (Nc6)",'e4 e5 Nf3 Nc6'], ['C44','Scotch Gambit','e4 e5 Nf3 Nc6 d4 exd4 Bc4'],
    ['C45','Scotch Game','e4 e5 Nf3 Nc6 d4'], ['C46','Three Knights Game','e4 e5 Nf3 Nc6 Nc3'],
    ['C47','Four Knights Game','e4 e5 Nf3 Nc6 Nc3 Nf6'], ['C47','Four Knights: Scotch','e4 e5 Nf3 Nc6 Nc3 Nf6 d4'],
    ['C48','Four Knights: Spanish','e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5'], ['C50','Italian Game','e4 e5 Nf3 Nc6 Bc4'],
    ['C50','Italian: Giuoco Pianissimo','e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6'],
    ['C51','Italian: Evans Gambit','e4 e5 Nf3 Nc6 Bc4 Bc5 b4'],
    ['C53','Italian: Giuoco Piano','e4 e5 Nf3 Nc6 Bc4 Bc5 c3'],
    ['C55','Italian: Two Knights','e4 e5 Nf3 Nc6 Bc4 Nf6'],
    ['C57','Italian: Fried Liver Attack','e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7'],
    ['C60','Ruy Lopez (Spanish)','e4 e5 Nf3 Nc6 Bb5'], ['C63','Ruy Lopez: Schliemann','e4 e5 Nf3 Nc6 Bb5 f5'],
    ['C64','Ruy Lopez: Classical','e4 e5 Nf3 Nc6 Bb5 Bc5'], ['C65','Ruy Lopez: Berlin','e4 e5 Nf3 Nc6 Bb5 Nf6'],
    ['C68','Ruy Lopez: Exchange','e4 e5 Nf3 Nc6 Bb5 a6 Bxc6'], ['C70','Ruy Lopez: Morphy','e4 e5 Nf3 Nc6 Bb5 a6'],
    ['C78','Ruy Lopez: Morphy (O-O)','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O'],
    ['C84','Ruy Lopez: Closed','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7'],
    ['C89','Ruy Lopez: Marshall Attack','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5'],
    ['D00',"Queen's Pawn: Double Pawn",'d4 d5'], ['D01','Richter-Veresov Attack','d4 d5 Nc3 Nf6 Bg5'],
    ['D02',"Queen's Pawn: Zukertort",'d4 d5 Nf3'], ['D02',"Queen's Pawn: Nf3/Nf6",'d4 d5 Nf3 Nf6'],
    ['D02','London System','d4 d5 Nf3 Nf6 Bf4'], ['D05','Colle System','d4 d5 Nf3 Nf6 e3'],
    ['D06',"Queen's Gambit",'d4 d5 c4'], ['D07','Chigorin Defense','d4 d5 c4 Nc6'],
    ['D08','Albin Countergambit','d4 d5 c4 e5'], ['D10','Slav Defense','d4 d5 c4 c6'],
    ['D13','Slav: Exchange','d4 d5 c4 c6 cxd5 cxd5'], ['D15','Slav: Main Line','d4 d5 c4 c6 Nf3 Nf6 Nc3'],
    ['D20',"Queen's Gambit Accepted",'d4 d5 c4 dxc4'], ['D30',"Queen's Gambit Declined",'d4 d5 c4 e6'],
    ['D31',"QGD: Queen's Knight",'d4 d5 c4 e6 Nc3'], ['D31','QGD: Semi-Slav Setup','d4 d5 c4 e6 Nc3 c6'],
    ['D35','QGD: Exchange','d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5'], ['D37','QGD: Three Knights','d4 d5 c4 e6 Nc3 Nf6'],
    ['D37','QGD: Main Line (Nf3)','d4 d5 c4 e6 Nc3 Nf6 Nf3'],
    ['D38','QGD: Ragozin','d4 d5 c4 e6 Nc3 Nf6 Nf3 Bb4'],
    ['D41','QGD: Semi-Tarrasch','d4 d5 c4 e6 Nc3 Nf6 Nf3 c5'],
    ['D43','Semi-Slav Defense','d4 d5 c4 c6 Nf3 Nf6 Nc3 e6'],
    ['D53','QGD: Orthodox Defense','d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7'],
    ['D70','Grünfeld Defense','d4 Nf6 c4 g6 Nc3 d5'], ['D80','Grünfeld: Three Knights','d4 Nf6 c4 g6 Nc3'],
    ['D85','Grünfeld: Exchange','d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3'],
    ['E00','East Indian','d4 Nf6 c4 e6'], ['E00','Catalan Opening','d4 Nf6 c4 e6 g3'],
    ['E04','Catalan: Open','d4 Nf6 c4 e6 g3 d5 Bg2 dxc4'], ['E10','Indian: Nf3 Setup','d4 Nf6 c4 e6 Nf3'],
    ['E11','Bogo-Indian Defense','d4 Nf6 c4 e6 Nf3 Bb4+'], ['E12',"Queen's Indian Defense",'d4 Nf6 c4 e6 Nf3 b6'],
    ['E20','Indian: Nc3 Setup','d4 Nf6 c4 e6 Nc3'], ['E20','Nimzo-Indian Defense','d4 Nf6 c4 e6 Nc3 Bb4'],
    ['E32','Nimzo-Indian: Classical','d4 Nf6 c4 e6 Nc3 Bb4 Qc2'],
    ['E41','Nimzo-Indian: Rubinstein','d4 Nf6 c4 e6 Nc3 Bb4 e3'],
    ['E60',"King's Indian Defense",'d4 Nf6 c4 g6'], ['E70',"King's Indian: Main Line",'d4 Nf6 c4 g6 Nc3 Bg7 e4 d6'],
    ['E76',"King's Indian: Four Pawns",'d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4'],
    ['E80',"King's Indian: Sämisch",'d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3'],
    ['E91',"King's Indian: Classical",'d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2'],
    ['B92','Sicilian: Najdorf (Be2)','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5 Nb3'],
    ['B96','Sicilian: Najdorf (Bg5)','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4'],
    ['B76','Sicilian: Dragon (Yugoslav)','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2'],
    ['B33','Sicilian: Sveshnikov (Ndb5)','e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Bg5 a6 Na3'],
    ['C65','Ruy Lopez: Berlin Endgame','e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8'],
    ['C88','Ruy Lopez: Closed (Anti-Marshall)','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O a4'],
    ['C18','French: Winawer (Main)','e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3'],
    ['B19','Caro-Kann: Classical (Main)','e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7'],
    ['D45','Semi-Slav: Meran Setup','d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7 Bd3 dxc4 Bxc4 b5'],
    ['E05','Catalan: Open Main Line','d4 Nf6 c4 e6 g3 d5 Bg2 dxc4 Nf3 Be7 O-O O-O Qc2'],
    ['D85','Grünfeld: Exchange (Main)','d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5'],
    ['D02','London System: Main Line','d4 d5 Nf3 Nf6 Bf4 e6 e3 c5 c3 Nc6 Nbd2'],
  ].map(([eco, name, line]) => ({ eco, name, moves: line.split(' ') }));

  const CHESS_BOOK_SKIP_STRONG = new Set([
    'Bongcloud Attack', 'Barnes Opening', 'Grob Attack', 'Anderssen Opening',
    "Petrov's: Stafford Gambit", 'Italian: Fried Liver Attack',
  ]);

  const CHESS_BOTS = {
    martin:       { name:'Martin',    icon:'🤪', elo:250,  style:'Chaos',       desc:'Randomly pushes pieces',       depth:1,  timeMs:60,  bookDepth:0,  noise:140, blunderPct:0.72, topPool:8, contempt:0,   delayMinMs:700,  delayMaxMs:1200, repertoire:[] },
    caleb:        { name:'Caleb',     icon:'🐣', elo:450,  style:'Novice',      desc:'Sees captures, misses defense', depth:1,  timeMs:70,  bookDepth:0,  noise:95,  blunderPct:0.50, topPool:5, contempt:0,   delayMinMs:750,  delayMaxMs:1300, repertoire:[] },
    beginner:     { name:'Ella',      icon:'🙂', elo:650,  style:'Beginner',    desc:'Basic captures & development',  depth:2,  timeMs:80,  bookDepth:2,  noise:75,  blunderPct:0.36, topPool:4, contempt:0,   delayMinMs:800,  delayMaxMs:1400, repertoire:['Italian',"Queen's Gambit"] },
    bram:         { name:'Bram',      icon:'🔥', elo:850,  style:'Gambiteer',   desc:'Reckless gambits & attacks',    depth:2,  timeMs:100, bookDepth:4,  noise:55,  blunderPct:0.25, topPool:3, contempt:35,  delayMinMs:850,  delayMaxMs:1500, repertoire:['Danish',"King's Gambit",'Evans','Stafford','Smith-Morra'] },
    casual:       { name:'Leo',       icon:'😎', elo:1050, style:'Casual',      desc:'Solid basics, rare blunders',   depth:3,  timeMs:120, bookDepth:4,  noise:42,  blunderPct:0.14, topPool:3, contempt:0,   delayMinMs:900,  delayMaxMs:1550, repertoire:['Italian','Scotch','QGD','Sicilian'] },
    nora:         { name:'Nora',      icon:'🛡️', elo:1200, style:'Solid',       desc:'Safe king & London/Caro-Kann',  depth:3,  timeMs:150, bookDepth:6,  noise:30,  blunderPct:0.08, topPool:2, contempt:-10, delayMinMs:950,  delayMaxMs:1650, repertoire:['London','Caro-Kann','Slav','QGD'] },
    intermediate: { name:'Sven',      icon:'🎯', elo:1350, style:'Balanced',    desc:'Sound tactics & middlegame',    depth:4,  timeMs:180, bookDepth:6,  noise:22,  blunderPct:0.04, topPool:2, contempt:5,   delayMinMs:1000, delayMaxMs:1750, repertoire:['Ruy Lopez','Italian','Sicilian',"Queen's Gambit"] },
    mila:         { name:'Mila',      icon:'⚡', elo:1500, style:'Attacker',    desc:'Sharp Sicilians & KID storms',  depth:4,  timeMs:220, bookDepth:8,  noise:16,  blunderPct:0.02, topPool:2, contempt:30,  delayMinMs:1050, delayMaxMs:1850, repertoire:['Sicilian',"King's Indian",'Evans','Vienna'] },
    club:         { name:'Nelson',    icon:'🎩', elo:1650, style:'Club',        desc:'Sharp tactics, active pieces',  depth:5,  timeMs:260, bookDepth:8,  noise:12,  blunderPct:0,    topPool:1, contempt:15,  delayMinMs:1100, delayMaxMs:1950, repertoire:['Ruy Lopez','Sicilian','Nimzo-Indian','QGD'] },
    viktor:       { name:'Viktor',    icon:'🏛️', elo:1800, style:'Positional',  desc:'Endgames, files & bishop pair', depth:5,  timeMs:320, bookDepth:10, noise:8,   blunderPct:0,    topPool:1, contempt:-5,  delayMinMs:1150, delayMaxMs:2050, repertoire:['Catalan','English','Réti','QGD','Caro-Kann','Berlin'] },
    anya:         { name:'Anya',      icon:'🗡️', elo:1950, style:'Tactician',   desc:'Punishes every loose piece',    depth:6,  timeMs:380, bookDepth:10, noise:4,   blunderPct:0,    topPool:1, contempt:15,  delayMinMs:1200, delayMaxMs:2150, repertoire:['Najdorf','Ruy Lopez','Grünfeld','Nimzo-Indian'] },
    master:       { name:'MasterBot', icon:'👑', elo:2100, style:'Master',      desc:'Full search + deep theory',     depth:7,  timeMs:480, bookDepth:12, noise:0,   blunderPct:0,    topPool:1, contempt:10,  delayMinMs:1250, delayMaxMs:2250, repertoire:[] },
    kaspar:       { name:'Kaspar',    icon:'🐉', elo:2250, style:'Grandmaster', desc:'Aggressive GM repertoire',      depth:8,  timeMs:620, bookDepth:14, noise:0,   blunderPct:0,    topPool:1, contempt:28,  delayMinMs:1350, delayMaxMs:2400, repertoire:['Najdorf',"King's Indian",'Grünfeld','Scotch','Ruy Lopez'] },
    stockmini:    { name:'StockMini', icon:'🧠', elo:2400, style:'Engine',       desc:'Strong engine + endgame tables',   depth:11, timeMs:850,  bookDepth:18, noise:0, blunderPct:0, topPool:1, contempt:0, delayMinMs:1200, delayMaxMs:2100, repertoire:[] },
    stockmax:     { name:'StockMax',  icon:'⚛️', elo:2700, style:'Super-Engine', desc:'Deep sliced search + full tables', depth:16, timeMs:1500, bookDepth:24, noise:0, blunderPct:0, topPool:1, contempt:0, delayMinMs:700,  delayMaxMs:1200, asyncSearch:true, repertoire:[] },
  };

  // PeSTO-tuned tapered middlegame & endgame values/PSTs (White perspective, a8=0..h1=63)
  const CHESS_MG_VAL = { p: 82, n: 337, b: 365, r: 477, q: 1025, k: 0 };
  const CHESS_EG_VAL = { p: 94, n: 281, b: 297, r: 512, q: 936, k: 0 };
  const CHESS_PHASE_W = { p: 0, n: 1, b: 1, r: 2, q: 4, k: 0 };
  const CHESS_PST_MG = {
    p:[0,0,0,0,0,0,0,0,98,134,61,95,68,126,34,-11,-6,7,26,31,65,56,25,-20,-14,13,6,21,23,12,17,-23,-27,-2,-5,12,17,6,10,-25,-26,-4,-4,-10,3,3,33,-12,-35,-1,-20,-23,-15,24,38,-22,0,0,0,0,0,0,0,0],
    n:[-167,-89,-34,-49,61,-97,-15,-107,-73,-41,72,36,23,62,7,-17,-47,60,37,65,84,129,73,44,-9,17,19,53,37,69,18,22,-13,4,16,13,28,19,21,-8,-23,-9,12,10,19,17,25,-16,-29,-53,-12,-3,-1,18,-14,-19,-105,-21,-58,-33,-17,-28,-19,-23],
    b:[-29,4,-82,-37,-25,-42,7,-8,-26,16,-18,-13,30,59,18,-47,-16,37,43,40,35,50,37,-2,-4,5,19,50,37,37,7,-2,-6,13,13,26,34,12,10,4,0,15,15,15,14,27,18,10,4,15,16,0,7,21,33,1,-33,-3,-14,-21,-13,-12,-39,-21],
    r:[32,42,32,51,63,9,31,43,27,32,58,62,80,67,26,44,-5,19,26,36,17,45,61,16,-24,-11,7,26,24,35,-8,-20,-36,-26,-12,-1,9,-7,6,-23,-45,-25,-16,-17,3,0,-5,-33,-44,-16,-20,-9,-1,11,-6,-71,-19,-13,1,17,16,7,-37,-26],
    q:[-28,0,29,12,59,44,43,45,-24,-39,-5,1,-16,57,28,54,-13,-17,7,8,29,56,47,57,-27,-27,-16,-16,-1,17,-2,1,-9,-26,-9,-10,-2,-4,3,-3,-14,2,-11,-2,-5,2,14,5,-35,-8,11,2,8,15,-3,1,-1,-18,-9,10,-15,-25,-31,-50],
    k:[-65,23,16,-15,-56,-34,2,13,29,-1,-20,-7,-8,-4,-38,-29,-9,24,2,-16,-20,6,22,-22,-17,-20,-12,-27,-30,-25,-14,-36,-49,-1,-27,-39,-46,-44,-33,-51,-14,-14,-22,-46,-44,-30,-15,-27,1,7,-8,-64,-43,-16,9,8,-15,36,12,-54,8,-28,24,14],
  };
  const CHESS_PST_EG = {
    p:[0,0,0,0,0,0,0,0,178,173,158,134,147,132,165,187,94,100,85,67,56,53,82,84,32,24,13,5,-2,4,17,17,13,9,-3,-7,-7,-8,3,-1,4,7,-6,1,0,-5,-1,-8,13,8,8,10,13,0,2,-7,0,0,0,0,0,0,0,0],
    n:[-58,-38,-13,-28,-31,-27,-63,-99,-25,-8,-25,-2,-9,-25,-24,-52,-24,-20,10,9,-1,-9,-19,-41,-17,3,22,22,22,11,8,-18,-18,-6,16,25,16,17,4,-18,-23,-3,-1,15,10,-3,-20,-22,-42,-20,-10,-5,-2,-20,-23,-44,-29,-51,-23,-15,-22,-18,-50,-64],
    b:[-14,-21,-11,-8,-7,-9,-17,-24,-8,-4,7,-12,-3,-13,-4,-14,2,-8,0,-1,-2,6,0,4,-3,9,12,9,14,10,3,2,-6,3,13,19,7,10,-3,-9,-12,-3,8,10,13,3,-7,-15,-14,-18,-7,-1,4,-9,-15,-27,-23,-9,-23,-5,-9,-16,-5,-17],
    r:[13,10,18,15,12,12,8,5,11,13,13,11,-3,3,8,3,7,7,7,5,4,-3,-5,-3,4,3,13,1,2,1,-1,2,3,5,8,4,-5,-6,-8,-11,-4,0,-5,-1,-7,-12,-8,-16,-6,-6,0,2,-9,-9,-11,-3,-9,2,3,-1,-5,-13,4,-20],
    q:[-9,22,22,27,27,19,10,20,-17,20,32,41,58,25,30,0,-20,6,9,49,47,35,19,9,3,22,24,45,57,40,57,36,-18,28,19,47,31,34,39,23,-16,-27,15,6,9,17,10,5,-22,-23,-30,-16,-16,-23,-36,-32,-33,-28,-22,-43,-5,-32,-20,-41],
    k:[-74,-35,-18,-18,-11,15,4,-17,-12,17,14,17,17,38,23,11,10,17,23,15,20,45,44,13,-8,22,24,27,26,33,26,3,-18,-4,21,24,27,23,9,-11,-19,-3,11,21,23,16,7,-9,-27,-11,4,13,14,4,-5,-17,-53,-34,-21,-11,-28,-14,-24,-43],
  };
  const CHESS_PST_K_EG = CHESS_PST_EG.k;
  const CHESS_KNIGHT_DIRS = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  const CHESS_BISHOP_DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const CHESS_ROOK_DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const CHESS_KING_DIRS = [...CHESS_BISHOP_DIRS, ...CHESS_ROOK_DIRS];

  const CHESS_PIECE_IDX = { wp:0, wn:1, wb:2, wr:3, wq:4, wk:5, bp:6, bn:7, bb:8, br:9, bq:10, bk:11 };
  const CHESS_ZOBRIST = (() => {
    let seed = 0x9e3779b9;
    const next = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) >>> 0; };
    const pHi = new Uint32Array(768), pLo = new Uint32Array(768), cHi = new Uint32Array(16), cLo = new Uint32Array(16), epHi = new Uint32Array(9), epLo = new Uint32Array(9);
    for (let i = 0; i < 768; i++) { pHi[i] = next(); pLo[i] = next(); }
    for (let i = 0; i < 16; i++) { cHi[i] = next(); cLo[i] = next(); }
    for (let i = 0; i < 9; i++) { epHi[i] = next(); epLo[i] = next(); }
    return { pHi, pLo, cHi, cLo, epHi, epLo, sHi: next(), sLo: next() };
  })();
  const chessCastleMask = (c) => (c.wK ? 1 : 0) | (c.wQ ? 2 : 0) | (c.bK ? 4 : 0) | (c.bQ ? 8 : 0);
  const chessPIdx = (p) => CHESS_PIECE_IDX[p.c + p.t];
  function chessHasEpCapture(st) {
    if (st.ep < 0) return false;
    const r = st.ep >> 3, c = st.ep & 7, pr = st.turn === 'w' ? r + 1 : r - 1;
    if (pr < 0 || pr >= 8) return false;
    for (const dc of [-1, 1]) { const nc = c + dc; if (nc >= 0 && nc < 8) { const p = st.board[pr * 8 + nc]; if (p && p.c === st.turn && p.t === 'p') return true; } }
    return false;
  }
  function chessComputeHash(st) {
    let hi = 0, lo = 0;
    for (let sq = 0; sq < 64; sq++) { const p = st.board[sq]; if (!p) continue; const idx = chessPIdx(p) * 64 + sq; hi ^= CHESS_ZOBRIST.pHi[idx]; lo ^= CHESS_ZOBRIST.pLo[idx]; }
    const cm = chessCastleMask(st.castling); hi ^= CHESS_ZOBRIST.cHi[cm]; lo ^= CHESS_ZOBRIST.cLo[cm];
    if (st.ep >= 0) { const f = st.ep & 7; hi ^= CHESS_ZOBRIST.epHi[f]; lo ^= CHESS_ZOBRIST.epLo[f]; }
    if (st.turn === 'b') { hi ^= CHESS_ZOBRIST.sHi; lo ^= CHESS_ZOBRIST.sLo; }
    st.hashHi = hi >>> 0; st.hashLo = lo >>> 0; return [st.hashHi, st.hashLo];
  }
  const CHESS_TT_SIZE = 1 << 18, CHESS_TT_MASK = CHESS_TT_SIZE - 1, CHESS_TT_EXACT = 1, CHESS_TT_LOWER = 2, CHESS_TT_UPPER = 3, CHESS_MATE = 100000, CHESS_MATE_BOUND = 90000;
  const CHESS_PROMO_DECODE = [null, 'q', 'r', 'b', 'n'], CHESS_PROMO_ENCODE = { q: 1, r: 2, b: 3, n: 4 };
  const chessPackMove = (m) => ((m.from & 63) | ((m.to & 63) << 6) | (((m.promo ? CHESS_PROMO_ENCODE[m.promo] : 0) & 7) << 12));
  const chessTT = {
    kHi: new Uint32Array(CHESS_TT_SIZE), kLo: new Uint32Array(CHESS_TT_SIZE), depth: new Int8Array(CHESS_TT_SIZE), flag: new Uint8Array(CHESS_TT_SIZE), age: new Uint8Array(CHESS_TT_SIZE), score: new Int32Array(CHESS_TT_SIZE), move: new Uint16Array(CHESS_TT_SIZE), gen: 1,
    clear() { this.flag.fill(0); this.gen = 1; },
    probe(hi, lo) { const i = hi & CHESS_TT_MASK; return this.flag[i] && this.kHi[i] === hi && this.kLo[i] === lo ? i : -1; },
    store(hi, lo, depth, flag, score, pk) {
      const i = hi & CHESS_TT_MASK, same = this.flag[i] && this.kHi[i] === hi && this.kLo[i] === lo;
      if (!this.flag[i] || this.age[i] !== this.gen || depth >= this.depth[i] || (same && flag === CHESS_TT_EXACT)) { this.kHi[i] = hi; this.kLo[i] = lo; this.depth[i] = depth; this.flag[i] = flag; this.age[i] = this.gen; this.score[i] = score; if (pk || !same) this.move[i] = pk; }
    },
  };
  const chessSqName = (sq) => CHESS_FILES[sq & 7] + CHESS_RANKS[sq >> 3];
  function chessParseSq(s) { if (!s || s.length < 2) return -1; const c = CHESS_FILES.indexOf(s[0]), r = CHESS_RANKS.indexOf(s[1]); return r < 0 || c < 0 ? -1 : r * 8 + c; }
  function chessPosKey(st) { let b = ''; for (let i = 0; i < 64; i++) { const p = st.board[i]; b += p ? (p.c === 'w' ? p.t.toUpperCase() : p.t) : '.'; } const c = (st.castling.wK ? 'K' : '') + (st.castling.wQ ? 'Q' : '') + (st.castling.bK ? 'k' : '') + (st.castling.bQ ? 'q' : ''); return `${b}|${st.turn}|${c || '-'}|${chessHasEpCapture(st) ? st.ep : -1}`; }
  function chessParseFEN(fen) {
    const parts = fen.trim().split(/\s+/), board = new Array(64).fill(null), rows = parts[0].split('/'), kingSq = { w: -1, b: -1 };
    for (let r = 0; r < 8; r++) { let c = 0; for (const ch of rows[r]) { if (ch >= '1' && ch <= '8') c += Number(ch); else { const color = ch === ch.toUpperCase() ? 'w' : 'b', type = ch.toLowerCase(), sq = r * 8 + c; board[sq] = { c: color, t: type }; if (type === 'k') kingSq[color] = sq; c++; } } }
    const turn = parts[1] === 'b' ? 'b' : 'w', castStr = parts[2] || '-', castling = { wK: castStr.includes('K'), wQ: castStr.includes('Q'), bK: castStr.includes('k'), bQ: castStr.includes('q') };
    const ep = parts[3] && parts[3] !== '-' ? chessParseSq(parts[3]) : -1;
    const state = { board, turn, castling, ep, halfmove: Number(parts[4] || 0), fullmove: Number(parts[5] || 1), kingSq, hashHi: 0, hashLo: 0, posCounts: Object.create(null) };
    chessComputeHash(state); state.posCounts[chessPosKey(state)] = 1; return state;
  }
  function chessCloneState(st) {
    const clone = { board: st.board.map((p) => (p ? { c: p.c, t: p.t } : null)), turn: st.turn, castling: { ...st.castling }, ep: st.ep, halfmove: st.halfmove, fullmove: st.fullmove, kingSq: { ...st.kingSq }, hashHi: st.hashHi >>> 0, hashLo: st.hashLo >>> 0, posCounts: { ...st.posCounts } };
    if (!clone.hashHi && !clone.hashLo) chessComputeHash(clone);
    return clone;
  }
  function chessIsAttacked(board, sq, byColor) {
    if (sq < 0) return false;
    const r = sq >> 3, c = sq & 7;
    const pawnRow = byColor === 'w' ? r + 1 : r - 1;
    if (pawnRow >= 0 && pawnRow < 8) {
      for (const dc of [-1, 1]) {
        const nc = c + dc;
        if (nc >= 0 && nc < 8) {
          const p = board[pawnRow * 8 + nc];
          if (p && p.c === byColor && p.t === 'p') return true;
        }
      }
    }
    for (const [dr, dc] of CHESS_KNIGHT_DIRS) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const p = board[nr * 8 + nc];
        if (p && p.c === byColor && p.t === 'n') return true;
      }
    }
    for (const [dr, dc] of CHESS_KING_DIRS) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const p = board[nr * 8 + nc];
        if (p && p.c === byColor && p.t === 'k') return true;
      }
    }
    for (const [dr, dc] of CHESS_BISHOP_DIRS) {
      let nr = r + dr, nc = c + dc;
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const p = board[nr * 8 + nc];
        if (p) { if (p.c === byColor && (p.t === 'b' || p.t === 'q')) return true; break; }
        nr += dr; nc += dc;
      }
    }
    for (const [dr, dc] of CHESS_ROOK_DIRS) {
      let nr = r + dr, nc = c + dc;
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const p = board[nr * 8 + nc];
        if (p) { if (p.c === byColor && (p.t === 'r' || p.t === 'q')) return true; break; }
        nr += dr; nc += dc;
      }
    }
    return false;
  }

  function chessPseudoMoves(st, onlyCaptures = false) {
    const moves = [];
    const us = st.turn, them = us === 'w' ? 'b' : 'w', board = st.board;
    const dir = us === 'w' ? -1 : 1, startRow = us === 'w' ? 6 : 1, promoRow = us === 'w' ? 0 : 7;
    for (let sq = 0; sq < 64; sq++) {
      const p = board[sq];
      if (!p || p.c !== us) continue;
      const r = sq >> 3, c = sq & 7;
      if (p.t === 'p') {
        const fwdRow = r + dir;
        if (fwdRow >= 0 && fwdRow < 8) {
          const fwdSq = fwdRow * 8 + c;
          if (!board[fwdSq]) {
            if (fwdRow === promoRow) {
              for (const pr of ['q', 'r', 'b', 'n']) moves.push({ from: sq, to: fwdSq, promo: pr });
            } else if (!onlyCaptures) {
              moves.push({ from: sq, to: fwdSq });
              if (r === startRow) {
                const dblSq = (r + dir * 2) * 8 + c;
                if (!board[dblSq]) moves.push({ from: sq, to: dblSq, dbl: true });
              }
            }
          }
          for (const dc of [-1, 1]) {
            const nc = c + dc;
            if (nc < 0 || nc >= 8) continue;
            const capSq = fwdRow * 8 + nc;
            const target = board[capSq];
            if (target && target.c === them) {
              if (fwdRow === promoRow) {
                for (const pr of ['q', 'r', 'b', 'n']) moves.push({ from: sq, to: capSq, promo: pr, cap: true });
              } else {
                moves.push({ from: sq, to: capSq, cap: true });
              }
            } else if (capSq === st.ep) {
              moves.push({ from: sq, to: capSq, ep: true, cap: true });
            }
          }
        }
      } else if (p.t === 'n') {
        for (const [dr, dc] of CHESS_KNIGHT_DIRS) {
          const nr = r + dr, nc = c + dc;
          if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) continue;
          const to = nr * 8 + nc, target = board[to];
          if (!target) { if (!onlyCaptures) moves.push({ from: sq, to }); }
          else if (target.c === them) moves.push({ from: sq, to, cap: true });
        }
      } else if (p.t === 'b' || p.t === 'r' || p.t === 'q') {
        const dirs = p.t === 'b' ? CHESS_BISHOP_DIRS : p.t === 'r' ? CHESS_ROOK_DIRS : CHESS_KING_DIRS;
        for (const [dr, dc] of dirs) {
          let nr = r + dr, nc = c + dc;
          while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
            const to = nr * 8 + nc, target = board[to];
            if (!target) { if (!onlyCaptures) moves.push({ from: sq, to }); }
            else { if (target.c === them) moves.push({ from: sq, to, cap: true }); break; }
            nr += dr; nc += dc;
          }
        }
      } else if (p.t === 'k') {
        for (const [dr, dc] of CHESS_KING_DIRS) {
          const nr = r + dr, nc = c + dc;
          if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) continue;
          const to = nr * 8 + nc, target = board[to];
          if (!target) { if (!onlyCaptures) moves.push({ from: sq, to }); }
          else if (target.c === them) moves.push({ from: sq, to, cap: true });
        }
        if (!onlyCaptures) {
          if (us === 'w' && sq === 60) {
            if (st.castling.wK && !board[61] && !board[62] && board[63]?.c === 'w' && board[63]?.t === 'r'
              && !chessIsAttacked(board, 60, 'b') && !chessIsAttacked(board, 61, 'b') && !chessIsAttacked(board, 62, 'b')) {
              moves.push({ from: 60, to: 62, castle: 'K' });
            }
            if (st.castling.wQ && !board[59] && !board[58] && !board[57] && board[56]?.c === 'w' && board[56]?.t === 'r'
              && !chessIsAttacked(board, 60, 'b') && !chessIsAttacked(board, 59, 'b') && !chessIsAttacked(board, 58, 'b')) {
              moves.push({ from: 60, to: 58, castle: 'Q' });
            }
          } else if (us === 'b' && sq === 4) {
            if (st.castling.bK && !board[5] && !board[6] && board[7]?.c === 'b' && board[7]?.t === 'r'
              && !chessIsAttacked(board, 4, 'w') && !chessIsAttacked(board, 5, 'w') && !chessIsAttacked(board, 6, 'w')) {
              moves.push({ from: 4, to: 6, castle: 'k' });
            }
            if (st.castling.bQ && !board[3] && !board[2] && !board[1] && board[0]?.c === 'b' && board[0]?.t === 'r'
              && !chessIsAttacked(board, 4, 'w') && !chessIsAttacked(board, 3, 'w') && !chessIsAttacked(board, 2, 'w')) {
              moves.push({ from: 4, to: 2, castle: 'q' });
            }
          }
        }
      }
    }
    return moves;
  }

  function chessMakeInPlace(st, move) {
    const us = st.turn, them = us === 'w' ? 'b' : 'w', piece = st.board[move.from], captured = st.board[move.to];
    let epCapSq = -1, epCapPiece = null;
    const prevHashHi = st.hashHi >>> 0, prevHashLo = st.hashLo >>> 0, prevCM = chessCastleMask(st.castling);
    const undo = { from: move.from, to: move.to, piece, captured, epCapSq: -1, epCapPiece: null, prevCastling: { ...st.castling }, prevEp: st.ep, prevHalfmove: st.halfmove, prevFullmove: st.fullmove, prevKingSq: { ...st.kingSq }, castle: move.castle || null, prevHashHi, prevHashLo };
    let hi = prevHashHi ^ CHESS_ZOBRIST.cHi[prevCM], lo = prevHashLo ^ CHESS_ZOBRIST.cLo[prevCM];
    if (st.ep >= 0) { const f = st.ep & 7; hi ^= CHESS_ZOBRIST.epHi[f]; lo ^= CHESS_ZOBRIST.epLo[f]; }
    const fIdx = chessPIdx(piece) * 64 + move.from; hi ^= CHESS_ZOBRIST.pHi[fIdx]; lo ^= CHESS_ZOBRIST.pLo[fIdx];
    if (captured) { const cIdx = chessPIdx(captured) * 64 + move.to; hi ^= CHESS_ZOBRIST.pHi[cIdx]; lo ^= CHESS_ZOBRIST.pLo[cIdx]; }
    const placed = move.promo ? { c: us, t: move.promo } : piece;
    st.board[move.to] = placed; st.board[move.from] = null;
    const tIdx = chessPIdx(placed) * 64 + move.to; hi ^= CHESS_ZOBRIST.pHi[tIdx]; lo ^= CHESS_ZOBRIST.pLo[tIdx];
    if (move.ep) { epCapSq = us === 'w' ? move.to + 8 : move.to - 8; epCapPiece = st.board[epCapSq]; st.board[epCapSq] = null; undo.epCapSq = epCapSq; undo.epCapPiece = epCapPiece; const eIdx = chessPIdx(epCapPiece) * 64 + epCapSq; hi ^= CHESS_ZOBRIST.pHi[eIdx]; lo ^= CHESS_ZOBRIST.pLo[eIdx]; }
    if (move.castle) { const rFrom = move.castle === 'K' ? 63 : move.castle === 'Q' ? 56 : move.castle === 'k' ? 7 : 0, rTo = move.castle === 'K' ? 61 : move.castle === 'Q' ? 59 : move.castle === 'k' ? 5 : 3, rook = st.board[rFrom]; st.board[rTo] = rook; st.board[rFrom] = null; const rf = chessPIdx(rook) * 64 + rFrom, rt = chessPIdx(rook) * 64 + rTo; hi ^= CHESS_ZOBRIST.pHi[rf] ^ CHESS_ZOBRIST.pHi[rt]; lo ^= CHESS_ZOBRIST.pLo[rf] ^ CHESS_ZOBRIST.pLo[rt]; }
    if (piece.t === 'k') st.kingSq[us] = move.to;
    if (move.from === 60 || move.to === 60) { st.castling.wK = false; st.castling.wQ = false; }
    if (move.from === 4 || move.to === 4) { st.castling.bK = false; st.castling.bQ = false; }
    if (move.from === 63 || move.to === 63) st.castling.wK = false;
    if (move.from === 56 || move.to === 56) st.castling.wQ = false;
    if (move.from === 7 || move.to === 7) st.castling.bK = false;
    if (move.from === 0 || move.to === 0) st.castling.bQ = false;
    const newCM = chessCastleMask(st.castling); hi ^= CHESS_ZOBRIST.cHi[newCM]; lo ^= CHESS_ZOBRIST.cLo[newCM];
    st.ep = move.dbl ? (us === 'w' ? move.to + 8 : move.to - 8) : -1;
    if (st.ep >= 0) { const f = st.ep & 7; hi ^= CHESS_ZOBRIST.epHi[f]; lo ^= CHESS_ZOBRIST.epLo[f]; }
    st.halfmove = (piece.t === 'p' || captured || move.ep) ? 0 : st.halfmove + 1;
    if (us === 'b') st.fullmove++;
    st.turn = them; st.hashHi = (hi ^ CHESS_ZOBRIST.sHi) >>> 0; st.hashLo = (lo ^ CHESS_ZOBRIST.sLo) >>> 0;
    return undo;
  }
  function chessUnmakeInPlace(st, undo) {
    const us = st.turn === 'w' ? 'b' : 'w';
    st.turn = us; st.castling = undo.prevCastling; st.ep = undo.prevEp; st.halfmove = undo.prevHalfmove; st.fullmove = undo.prevFullmove; st.kingSq = undo.prevKingSq; st.hashHi = undo.prevHashHi; st.hashLo = undo.prevHashLo;
    st.board[undo.from] = undo.piece; st.board[undo.to] = undo.captured;
    if (undo.epCapSq !== -1) st.board[undo.epCapSq] = undo.epCapPiece;
    if (undo.castle === 'K') { st.board[63] = st.board[61]; st.board[61] = null; }
    else if (undo.castle === 'Q') { st.board[56] = st.board[59]; st.board[59] = null; }
    else if (undo.castle === 'k') { st.board[7] = st.board[5]; st.board[5] = null; }
    else if (undo.castle === 'q') { st.board[0] = st.board[3]; st.board[3] = null; }
  }
  function chessMakeNullMove(st) {
    const undo = { prevEp: st.ep, prevHalfmove: st.halfmove, prevHashHi: st.hashHi >>> 0, prevHashLo: st.hashLo >>> 0 };
    let hi = undo.prevHashHi, lo = undo.prevHashLo;
    if (st.ep >= 0) { const f = st.ep & 7; hi ^= CHESS_ZOBRIST.epHi[f]; lo ^= CHESS_ZOBRIST.epLo[f]; }
    st.ep = -1; st.halfmove++; st.turn = st.turn === 'w' ? 'b' : 'w';
    st.hashHi = (hi ^ CHESS_ZOBRIST.sHi) >>> 0; st.hashLo = (lo ^ CHESS_ZOBRIST.sLo) >>> 0;
    return undo;
  }
  function chessUnmakeNullMove(st, undo) { st.turn = st.turn === 'w' ? 'b' : 'w'; st.ep = undo.prevEp; st.halfmove = undo.prevHalfmove; st.hashHi = undo.prevHashHi; st.hashLo = undo.prevHashLo; }
  function chessLegalMoves(st, onlyCaptures = false) {
    const pseudo = chessPseudoMoves(st, onlyCaptures);
    const legal = [];
    const us = st.turn, them = us === 'w' ? 'b' : 'w';
    for (const m of pseudo) {
      const u = chessMakeInPlace(st, m);
      const ok = !chessIsAttacked(st.board, st.kingSq[us], them);
      chessUnmakeInPlace(st, u);
      if (ok) legal.push(m);
    }
    return legal;
  }

  function chessInsufficient(board) {
    const pcs = { w: [], b: [] };
    for (let i = 0; i < 64; i++) {
      const p = board[i];
      if (p && p.t !== 'k') pcs[p.c].push({ t: p.t, sq: i });
    }
    const wt = pcs.w, bt = pcs.b;
    if (!wt.length && !bt.length) return true;
    if (wt.length === 1 && !bt.length && (wt[0].t === 'b' || wt[0].t === 'n')) return true;
    if (bt.length === 1 && !wt.length && (bt[0].t === 'b' || bt[0].t === 'n')) return true;
    if (wt.length === 1 && bt.length === 1 && wt[0].t === 'b' && bt[0].t === 'b') {
      return (((wt[0].sq >> 3) + (wt[0].sq & 7)) & 1) === (((bt[0].sq >> 3) + (bt[0].sq & 7)) & 1);
    }
    return false;
  }

  function chessTimeoutDraw(board, winnerColor) {
    let hasMatingPiece = false;
    let minors = 0;
    for (let i = 0; i < 64; i++) {
      const p = board[i];
      if (!p || p.c !== winnerColor || p.t === 'k') continue;
      if (p.t === 'p' || p.t === 'r' || p.t === 'q') { hasMatingPiece = true; break; }
      minors++;
    }
    if (hasMatingPiece || minors >= 2) return false;
    if (minors === 0) return true;
    // With 1 minor piece, only a draw if the timed-out side also has no non-king pieces
    for (let i = 0; i < 64; i++) {
      const p = board[i];
      if (p && p.c !== winnerColor && p.t !== 'k') return false;
    }
    return true;
  }

  function chessMoveSAN(stBefore, move, legalBefore, stAfter) {
    const opp = stAfter.turn === 'w' ? 'b' : 'w';
    const inChk = chessIsAttacked(stAfter.board, stAfter.kingSq[stAfter.turn], opp);
    const suffix = inChk ? (chessLegalMoves(stAfter).length === 0 ? '#' : '+') : '';
    if (move.castle === 'K' || move.castle === 'k') return 'O-O' + suffix;
    if (move.castle === 'Q' || move.castle === 'q') return 'O-O-O' + suffix;
    const p = stBefore.board[move.from];
    let san = '';
    if (p.t === 'p') {
      if (move.cap) san += CHESS_FILES[move.from & 7] + 'x';
      san += chessSqName(move.to);
      if (move.promo) san += '=' + move.promo.toUpperCase();
    } else {
      san += p.t.toUpperCase();
      const ambig = legalBefore.filter((m) => m.to === move.to && m.from !== move.from && stBefore.board[m.from]?.t === p.t);
      if (ambig.length) {
        const sameFile = ambig.some((m) => (m.from & 7) === (move.from & 7));
        const sameRank = ambig.some((m) => (m.from >> 3) === (move.from >> 3));
        if (!sameFile) san += CHESS_FILES[move.from & 7];
        else if (!sameRank) san += CHESS_RANKS[move.from >> 3];
        else san += chessSqName(move.from);
      }
      if (move.cap) san += 'x';
      san += chessSqName(move.to);
    }
    return san + suffix;
  }

  const CHESS_OPENING_POS_MAP = new Map(), CHESS_OPENING_BOOK = new Map();
  const chessOpeningBoardKey = (st) => chessPosKey(st);
  function chessMatchSanMove(st, legal, sanRaw) {
    const san = sanRaw.replace(/[+#?!]+$/g, '');
    if (san === 'O-O' || san === '0-0') return legal.find((m) => m.castle === 'K' || m.castle === 'k') || null;
    if (san === 'O-O-O' || san === '0-0-0') return legal.find((m) => m.castle === 'Q' || m.castle === 'q') || null;
    const promoM = san.match(/=([QRBN])/i), promo = promoM ? promoM[1].toLowerCase() : null;
    const clean = san.replace(/=([QRBN])/i, '').replace(/x/g, '');
    let pieceType = 'p', disambig = '', destStr = '';
    if (/^[NBRQK]/.test(clean)) { pieceType = clean[0].toLowerCase(); destStr = clean.slice(-2); disambig = clean.slice(1, -2); }
    else { destStr = clean.slice(-2); disambig = clean.slice(0, -2); }
    const to = chessParseSq(destStr); if (to < 0) return null;
    return legal.find((m) => {
      if (m.to !== to) return false;
      const p = st.board[m.from];
      if (!p || p.t !== pieceType || (m.promo || null) !== promo) return false;
      if (disambig) { const f = CHESS_FILES[m.from & 7], r = CHESS_RANKS[m.from >> 3]; if (disambig.length === 1) { if (f !== disambig && r !== disambig) return false; } else if (f + r !== disambig) return false; }
      return true;
    }) || null;
  }
  function chessInitOpenings() {
    for (const op of CHESS_OPENINGS) {
      const st = chessParseFEN(CHESS_START_FEN);
      for (let i = 0; i < op.moves.length; i++) {
        const san = op.moves[i], mv = chessMatchSanMove(st, chessLegalMoves(st), san); if (!mv) break;
        const bk = chessOpeningBoardKey(st); let entries = CHESS_OPENING_BOOK.get(bk);
        if (!entries) { entries = []; CHESS_OPENING_BOOK.set(bk, entries); }
        const packed = chessPackMove(mv); let ex = entries.find((e) => e.packed === packed);
        if (!ex) { ex = { from: mv.from, to: mv.to, promo: mv.promo || null, packed, san, weight: 0, names: [] }; entries.push(ex); }
        ex.weight++; if (!ex.names.includes(op.name)) ex.names.push(op.name);
        chessMakeInPlace(st, mv);
        if (i === op.moves.length - 1) CHESS_OPENING_POS_MAP.set(chessOpeningBoardKey(st), { eco: op.eco, name: op.name, ply: i + 1 });
      }
    }
  }
  chessInitOpenings();
  function chessOpeningInfo(targetPly = null) {
    const maxPly = targetPly == null ? chess.viewPly : clamp(targetPly, 0, chess.moves.length);
    for (let ply = maxPly; ply >= 1; ply--) { const st = chess.moves[ply - 1]?.stateAfter; if (!st) continue; const found = CHESS_OPENING_POS_MAP.get(chessOpeningBoardKey(st)); if (found) return { eco: found.eco, name: found.name, ply }; }
    return { eco: '', name: maxPly ? 'Opening position' : 'Starting position', ply: 0 };
  }
  const chessOpeningBookEntryAt = (st) => CHESS_OPENING_POS_MAP.get(chessOpeningBoardKey(st)) || null;
  const chessOpeningPrefixMatches = (seq, op) => seq.length <= op.moves.length && seq.every((s, i) => s === op.moves[i]);
  const chessOpeningBookMove = (prior, san, mv) => CHESS_OPENINGS.some((op) => chessOpeningPrefixMatches([...prior, san], op)) ? mv : null;
  function chessPickBookMove(st, cfg) {
    const maxBookPly = cfg.bookDepth || 0; if (maxBookPly <= 0 || (st.fullmove - 1) * 2 + (st.turn === 'b' ? 1 : 0) >= maxBookPly) return null;
    const entries = CHESS_OPENING_BOOK.get(chessOpeningBoardKey(st)); if (!entries || !entries.length) return null;
    const legal = chessLegalMoves(st), isStrong = (cfg.elo || 0) >= 1300, cands = [];
    for (const e of entries) {
      const mv = legal.find((m) => m.from === e.from && m.to === e.to && (m.promo || null) === (e.promo || null)); if (!mv) continue;
      if (isStrong && e.names.every((n) => CHESS_BOOK_SKIP_STRONG.has(n))) continue;
      let w = e.weight;
      if (cfg.repertoire?.length && e.names.some((n) => cfg.repertoire.some((tag) => n.toLowerCase().includes(tag.toLowerCase())))) w = w * 4 + 3;
      cands.push({ mv, w });
    }
    if (!cands.length) return null;
    let r = Math.random() * cands.reduce((s, x) => s + x.w, 0);
    for (const x of cands) { r -= x.w; if (r <= 0) return x.mv; }
    return cands[0].mv;
  }
  function chessSmallestAttacker(board, sq, byColor) {
    const r = sq >> 3, c = sq & 7, pr = byColor === 'w' ? r + 1 : r - 1;
    if (pr >= 0 && pr < 8) { for (const dc of [-1, 1]) { const nc = c + dc; if (nc >= 0 && nc < 8) { const i = pr * 8 + nc, p = board[i]; if (p && p.c === byColor && p.t === 'p') return i; } } }
    for (const [dr, dc] of CHESS_KNIGHT_DIRS) { const nr = r + dr, nc = c + dc; if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) { const i = nr * 8 + nc, p = board[i]; if (p && p.c === byColor && p.t === 'n') return i; } }
    let queenSq = -1;
    for (const [dr, dc] of CHESS_BISHOP_DIRS) { let nr = r + dr, nc = c + dc; while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) { const i = nr * 8 + nc, p = board[i]; if (p) { if (p.c === byColor) { if (p.t === 'b') return i; if (p.t === 'q' && queenSq < 0) queenSq = i; } break; } nr += dr; nc += dc; } }
    for (const [dr, dc] of CHESS_ROOK_DIRS) { let nr = r + dr, nc = c + dc; while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) { const i = nr * 8 + nc, p = board[i]; if (p) { if (p.c === byColor) { if (p.t === 'r') return i; if (p.t === 'q' && queenSq < 0) queenSq = i; } break; } nr += dr; nc += dc; } }
    if (queenSq >= 0) return queenSq;
    for (const [dr, dc] of CHESS_KING_DIRS) { const nr = r + dr, nc = c + dc; if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) { const i = nr * 8 + nc, p = board[i]; if (p && p.c === byColor && p.t === 'k') return i; } }
    return -1;
  }
  function chessSEE(st, move) {
    const val = (t) => (t === 'k' ? 20000 : CHESS_PIECE_VAL[t] || 0);
    const board = st.board.slice(), to = move.to, moving = board[move.from]; if (!moving) return 0;
    const gains = [(move.ep ? 100 : (board[to] ? val(board[to].t) : 0)) + (move.promo ? val(move.promo) - 100 : 0)];
    let side = st.turn === 'w' ? 'b' : 'w';
    const placed = move.promo ? { c: st.turn, t: move.promo } : moving;
    board[move.from] = null; if (move.ep) board[st.turn === 'w' ? to + 8 : to - 8] = null; board[to] = placed;
    let curVal = val(placed.t), depth = 1;
    while (depth < 16) {
      const attSq = chessSmallestAttacker(board, to, side); if (attSq < 0) break;
      const att = board[attSq]; gains.push(curVal - gains[depth - 1]);
      if (Math.max(-gains[depth - 1], gains[depth]) < 0) break;
      board[attSq] = null; board[to] = att; curVal = val(att.t); side = side === 'w' ? 'b' : 'w'; depth++;
    }
    while (--depth > 0) gains[depth - 1] = -Math.max(-gains[depth - 1], gains[depth]);
    return gains[0];
  }
  function chessHasNonPawnMaterial(st, color) { for (let i = 0; i < 64; i++) { const p = st.board[i]; if (p && p.c === color && p.t !== 'p' && p.t !== 'k') return true; } return false; }
  const _evWPf = new Int8Array(8), _evBPf = new Int8Array(8), _evWP = new Int8Array(8), _evBP = new Int8Array(8), _evWR = new Int8Array(10), _evBR = new Int8Array(10);
  const _evPassMG = [0, 5, 10, 20, 38, 68, 115, 0], _evPassEG = [0, 8, 16, 34, 65, 115, 190, 0];
  const _sqCheb = (a, b) => Math.max(Math.abs((a >> 3) - (b >> 3)), Math.abs((a & 7) - (b & 7)));
  const _sqManh = (a, b) => Math.abs((a >> 3) - (b >> 3)) + Math.abs((a & 7) - (b & 7));
  const _edgeDist = (sq) => Math.min(sq >> 3, 7 - (sq >> 3), sq & 7, 7 - (sq & 7));
  const _centerDist = (sq) => Math.abs((sq >> 3) - 3.5) + Math.abs((sq & 7) - 3.5);
  const _isLightSq = (sq) => (((sq >> 3) + (sq & 7)) & 1) === 0;

  // Analytical miniature endgame table / theoretical recognizer (<= 6 pieces or pure opposite-colored bishops).
  // Returns { score } from White's perspective or { scale } for drawish fortresses.
  function chessEndgameTableEval(st, counts) {
    const { total, wp, bp, wn, bn, wb, bb, wr, br, wq, bq, wbColor, bbColor, wnSq, bnSq } = counts;
    const wk = st.kingSq.w, bk = st.kingSq.b;
    if (wk < 0 || bk < 0) return null;

    // 1. K+N+N vs K (cannot force checkmate)
    if (total === 4 && ((wn === 2 && !wp && !wb && !wr && !wq && !bp && !bn && !bb && !br && !bq) || (bn === 2 && !bp && !bb && !br && !bq && !wp && !wn && !wb && !wr && !wq))) {
      return { score: 0 };
    }

    // 2. K+P vs K (Rule of the Square, rook-pawn corner draw, key squares & opposition)
    if (total === 3 && ((wp === 1 && !bp && !wn && !wb && !wr && !wq && !bn && !bb && !br && !bq) || (bp === 1 && !wp && !wn && !wb && !wr && !wq && !bn && !bb && !br && !bq))) {
      const isW = wp === 1;
      const psq = isW ? _evWP[0] : _evBP[0];
      const pr = psq >> 3, pc = psq & 7;
      const ak = isW ? wk : bk, dk = isW ? bk : wk;
      const promoSq = isW ? pc : (56 + pc);
      const distPromo = isW ? pr : (7 - pr);
      const stepsToPromo = distPromo === 6 ? 5 : distPromo;
      const turnBonus = st.turn === (isW ? 'w' : 'b') ? 0 : 1;
      const dDefToPromo = _sqCheb(dk, promoSq);
      const ownKingBlocks = (ak & 7) === pc && (isW ? (ak >> 3) < pr : (ak >> 3) > pr);

      // Unstoppable passed pawn (Rule of the Square)
      if (!ownKingBlocks && dDefToPromo > stepsToPromo + turnBonus) {
        const sc = 780 + (7 - distPromo) * 28;
        return { score: isW ? sc : -sc };
      }

      // Rook pawn draw when defending king reaches promotion corner area or cuts off attacking king
      if (pc === 0 || pc === 7) {
        const dAttToCorner = _sqCheb(ak, promoSq);
        if (dDefToPromo <= 1 || (dDefToPromo < dAttToCorner && dDefToPromo <= stepsToPromo + turnBonus)) {
          return { score: isW ? 12 : -12 };
        }
      }

      // Key squares & direct opposition (ranks mapped 1..6 from own 2nd to 7th rank)
      const ar = ak >> 3, ac = ak & 7, dr = dk >> 3, dc = dk & 7;
      const adv = isW ? (7 - pr) : pr;
      const atkAdv = isW ? (7 - ar) : ar;
      const defAdv = isW ? (7 - dr) : dr;
      const sameOpp = (Math.abs(ar - dr) === 2 && ac === dc) || (Math.abs(ac - dc) === 2 && ar === dr);
      const hasOpp = sameOpp && st.turn !== (isW ? 'w' : 'b');

      let keyWin = false;
      if (adv <= 3) {
        if (atkAdv >= adv + 2 && Math.abs(ac - pc) <= 1) keyWin = true;
      } else if (adv === 4) {
        if (atkAdv >= 5 && Math.abs(ac - pc) <= 1) keyWin = true;
      } else if (adv === 5) {
        if ((atkAdv >= 6 && Math.abs(ac - pc) <= 1) || (atkAdv === 5 && Math.abs(ac - pc) <= 1 && hasOpp)) keyWin = true;
      } else if (adv === 6) {
        if (_sqCheb(ak, promoSq) <= 1 && dDefToPromo > 1) keyWin = true;
      }
      if (keyWin) {
        const sc = 480 + adv * 38 - _sqManh(ak, psq) * 4;
        return { score: isW ? sc : -sc };
      }
      if (dc === pc && defAdv > adv && defAdv <= 7) {
        const sc = 55 + adv * 14 - (defAdv - adv) * 8;
        return { score: isW ? sc : -sc };
      }
      return null;
    }

    // 3. K+B+RP vs K (wrong-colored bishop corner draw)
    if (total === 4 && ((wb === 1 && wp === 1 && !wn && !wr && !wq && !bp && !bn && !bb && !br && !bq) || (bb === 1 && bp === 1 && !bn && !br && !bq && !wp && !wn && !wb && !wr && !wq))) {
      const isW = wp === 1;
      const psq = isW ? _evWP[0] : _evBP[0], pc = psq & 7;
      if (pc === 0 || pc === 7) {
        const promoSq = isW ? pc : (56 + pc);
        const bIsLight = isW ? wbColor : bbColor;
        const dk = isW ? bk : wk;
        if (bIsLight !== _isLightSq(promoSq) && _sqCheb(dk, promoSq) <= 1) {
          return { score: isW ? 10 : -10 };
        }
      }
    }

    // 4. K+Q vs K
    if (total === 3 && ((wq === 1 && !wp && !wn && !wb && !wr && !bp && !bn && !bb && !br && !bq) || (bq === 1 && !bp && !bn && !bb && !br && !wp && !wn && !wb && !wr && !wq))) {
      const isW = wq === 1, ak = isW ? wk : bk, dk = isW ? bk : wk;
      const sc = 1100 + _centerDist(dk) * 28 + (14 - _sqManh(ak, dk)) * 12 + (3 - _edgeDist(dk)) * 30;
      return { score: isW ? sc : -sc };
    }

    // 5. K+R vs K
    if (total === 3 && ((wr === 1 && !wp && !wn && !wb && !wq && !bp && !bn && !bb && !br && !bq) || (br === 1 && !bp && !bn && !bb && !bq && !wp && !wn && !wb && !wr && !wq))) {
      const isW = wr === 1, ak = isW ? wk : bk, dk = isW ? bk : wk;
      const sc = 760 + _centerDist(dk) * 32 + (14 - _sqManh(ak, dk)) * 14 + (3 - _edgeDist(dk)) * 38;
      return { score: isW ? sc : -sc };
    }

    // 6. K+B+B vs K
    if (total === 4 && ((wb === 2 && !wp && !wn && !wr && !wq && !bp && !bn && !bb && !br && !bq) || (bb === 2 && !bp && !bn && !br && !bq && !wp && !wn && !wb && !wr && !wq))) {
      const isW = wb === 2, ak = isW ? wk : bk, dk = isW ? bk : wk;
      const sc = 760 + _centerDist(dk) * 35 + (14 - _sqManh(ak, dk)) * 14 + (3 - _edgeDist(dk)) * 36;
      return { score: isW ? sc : -sc };
    }

    // 7. K+B+N vs K (exact mating corner matching bishop's square color!)
    if (total === 4 && ((wb === 1 && wn === 1 && !wp && !wr && !wq && !bp && !bn && !bb && !br && !bq) || (bb === 1 && bn === 1 && !bp && !br && !bq && !wp && !wn && !wb && !wr && !wq))) {
      const isW = wb === 1, ak = isW ? wk : bk, dk = isW ? bk : wk, nSq = isW ? wnSq : bnSq;
      const bIsLight = isW ? wbColor : bbColor;
      const c1 = bIsLight ? 0 : 56, c2 = bIsLight ? 63 : 7;
      const w1 = bIsLight ? 56 : 0, w2 = bIsLight ? 7 : 63;
      const dCorner = Math.min(_sqCheb(dk, c1), _sqCheb(dk, c2));
      const dWrong = Math.min(_sqCheb(dk, w1), _sqCheb(dk, w2));
      const sc = 740 + (7 - dCorner) * 58 + (14 - _sqManh(ak, dk)) * 14 + (3 - _edgeDist(dk)) * 22 - (dWrong <= 1 ? 120 : 0) - (nSq >= 0 ? _sqManh(nSq, dk) * 3 : 0);
      return { score: isW ? sc : -sc };
    }

    // 8. Pure opposite-colored bishops endgame scaling (strong draw tendency)
    if (!wq && !bq && !wr && !br && !wn && !bn && wb === 1 && bb === 1 && wbColor !== bbColor) {
      return { scale: Math.abs(wp - bp) <= 2 ? 0.48 : 0.72 };
    }

    return null;
  }

  function chessEvaluate(st) {
    let mgW = 0, egW = 0, phase = 0, wb = 0, bb = 0, wn = 0, bn = 0, wr = 0, br = 0, wq = 0, bq = 0, wm = 0, bm = 0;
    let wbColor = false, bbColor = false, wnSq = -1, bnSq = -1;
    let wPc = 0, bPc = 0, wRc = 0, bRc = 0, wMinorsHome = 0, bMinorsHome = 0, wQMoved = false, bQMoved = false, total = 0;
    _evWPf.fill(0); _evBPf.fill(0); const board = st.board;
    for (let sq = 0; sq < 64; sq++) {
      const p = board[sq]; if (!p) continue; total++;
      const r = sq >> 3, c = sq & 7, t = p.t, isW = p.c === 'w', idx = isW ? sq : ((7 - r) * 8 + c);
      const mg = CHESS_MG_VAL[t] + CHESS_PST_MG[t][idx], eg = CHESS_EG_VAL[t] + CHESS_PST_EG[t][idx];
      if (isW) { mgW += mg; egW += eg; wm += CHESS_MG_VAL[t]; } else { mgW -= mg; egW -= eg; bm += CHESS_MG_VAL[t]; }
      phase += CHESS_PHASE_W[t];
      if (t === 'p') { if (isW) { _evWPf[c]++; if (wPc < 8) _evWP[wPc++] = sq; } else { _evBPf[c]++; if (bPc < 8) _evBP[bPc++] = sq; } }
      else if (t === 'b') { if (isW) { wb++; wbColor = _isLightSq(sq); if (sq === 58 || sq === 61) wMinorsHome++; } else { bb++; bbColor = _isLightSq(sq); if (sq === 2 || sq === 5) bMinorsHome++; } }
      else if (t === 'n') { if (isW) { wn++; wnSq = sq; if (sq === 57 || sq === 62) wMinorsHome++; } else { bn++; bnSq = sq; if (sq === 1 || sq === 6) bMinorsHome++; } }
      else if (t === 'r') { if (isW) { wr++; if (wRc < 10) _evWR[wRc++] = sq; } else { br++; if (bRc < 10) _evBR[bRc++] = sq; } }
      else if (t === 'q') { if (isW) { wq++; if (sq !== 59) wQMoved = true; } else { bq++; if (sq !== 3) bQMoved = true; } }
    }

    if (total <= 6 || (!wq && !bq && !wr && !br && !wn && !bn && wb === 1 && bb === 1 && wbColor !== bbColor)) {
      const tb = chessEndgameTableEval(st, { total, wp: wPc, bp: bPc, wn, bn, wb, bb, wr, br, wq, bq, wbColor, bbColor, wnSq, bnSq });
      if (tb && typeof tb.score === 'number') return (st.turn === 'w' ? tb.score : -tb.score) + 10;
      if (tb && typeof tb.scale === 'number') {
        const pC = Math.min(24, phase), sc = ((mgW * pC + egW * (24 - pC)) / 24) * tb.scale;
        return (st.turn === 'w' ? (sc | 0) : -(sc | 0)) + 10;
      }
    }

    if (wb >= 2) { mgW += 30; egW += 50; } if (bb >= 2) { mgW -= 30; egW -= 50; }
    for (let f = 0; f < 8; f++) {
      const wf = _evWPf[f], bf = _evBPf[f];
      if (wf > 1) { mgW -= 12 * (wf - 1); egW -= 20 * (wf - 1); } if (bf > 1) { mgW += 12 * (bf - 1); egW += 20 * (bf - 1); }
      if (wf > 0 && (f === 0 || !_evWPf[f - 1]) && (f === 7 || !_evWPf[f + 1])) { mgW -= 14 * wf; egW -= 18 * wf; }
      if (bf > 0 && (f === 0 || !_evBPf[f - 1]) && (f === 7 || !_evBPf[f + 1])) { mgW += 14 * bf; egW += 18 * bf; }
    }

    let wOn2nd = false, bOn7th = false;
    const wPassFiles = [0, 0, 0, 0, 0, 0, 0, 0], bPassFiles = [0, 0, 0, 0, 0, 0, 0, 0];
    const wk = st.kingSq.w, bk = st.kingSq.b;
    for (let i = 0; i < wPc; i++) {
      const sq = _evWP[i], r = sq >> 3, c = sq & 7; if (r === 6) wOn2nd = true;
      let passed = true; for (let j = 0; j < bPc; j++) { const o = _evBP[j]; if ((o >> 3) < r && Math.abs((o & 7) - c) <= 1) { passed = false; break; } }
      if (passed) {
        wPassFiles[c] = r + 1;
        const a = 7 - r; mgW += _evPassMG[a]; egW += _evPassEG[a] + (r > 0 && !board[sq - 8] ? a * 4 : 0);
        if (phase <= 10 && wk >= 0 && bk >= 0) egW += Math.min(20, _sqCheb(bk, sq) * 3) - Math.min(16, _sqCheb(wk, sq) * 2);
      }
      if (r < 7) { const l = c > 0 ? board[sq + 7] : null, rt = c < 7 ? board[sq + 9] : null; if ((l && l.c === 'w' && l.t === 'p') || (rt && rt.c === 'w' && rt.t === 'p')) { mgW += 6; egW += 10; } }
    }
    for (let i = 0; i < bPc; i++) {
      const sq = _evBP[i], r = sq >> 3, c = sq & 7; if (r === 1) bOn7th = true;
      let passed = true; for (let j = 0; j < wPc; j++) { const o = _evWP[j]; if ((o >> 3) > r && Math.abs((o & 7) - c) <= 1) { passed = false; break; } }
      if (passed) {
        bPassFiles[c] = r + 1;
        const a = r; mgW -= _evPassMG[a]; egW -= _evPassEG[a] + (r < 7 && !board[sq + 8] ? a * 4 : 0);
        if (phase <= 10 && wk >= 0 && bk >= 0) egW -= Math.min(20, _sqCheb(wk, sq) * 3) - Math.min(16, _sqCheb(bk, sq) * 2);
      }
      if (r > 0) { const l = c > 0 ? board[sq - 9] : null, rt = c < 7 ? board[sq - 7] : null; if ((l && l.c === 'b' && l.t === 'p') || (rt && rt.c === 'b' && rt.t === 'p')) { mgW -= 6; egW -= 10; } }
    }

    // Knight outposts (ranks 4-6, pawn-supported, safe from enemy pawns)
    if (wn || bn) {
      for (let sq = 16; sq < 48; sq++) {
        const p = board[sq]; if (!p || p.t !== 'n') continue;
        const r = sq >> 3, c = sq & 7;
        if (p.c === 'w' && r >= 2 && r <= 4) {
          const sup = (c > 0 && board[sq + 7]?.c === 'w' && board[sq + 7]?.t === 'p') || (c < 7 && board[sq + 9]?.c === 'w' && board[sq + 9]?.t === 'p');
          if (sup) { let att = false; for (let j = 0; j < bPc; j++) { const o = _evBP[j]; if ((o >> 3) < r && Math.abs((o & 7) - c) === 1) { att = true; break; } } if (!att) { mgW += 22; egW += 15; } }
        } else if (p.c === 'b' && r >= 3 && r <= 5) {
          const sup = (c > 0 && board[sq - 9]?.c === 'b' && board[sq - 9]?.t === 'p') || (c < 7 && board[sq - 7]?.c === 'b' && board[sq - 7]?.t === 'p');
          if (sup) { let att = false; for (let j = 0; j < wPc; j++) { const o = _evWP[j]; if ((o >> 3) > r && Math.abs((o & 7) - c) === 1) { att = true; break; } } if (!att) { mgW -= 22; egW -= 15; } }
        }
      }
    }

    // Rooks: open/semi-open files, 7th rank, Tarrasch Rule (behind passed pawns), connected rooks
    for (let i = 0; i < wRc; i++) {
      const sq = _evWR[i], r = sq >> 3, c = sq & 7;
      if (!_evWPf[c]) { mgW += _evBPf[c] ? 12 : 22; egW += _evBPf[c] ? 6 : 12; }
      if (r === 1 && ((bk >> 3) === 0 || bOn7th)) { mgW += 18; egW += 28; }
      if (wPassFiles[c] && r > wPassFiles[c] - 1) egW += 22;
      if (bPassFiles[c] && r < bPassFiles[c] - 1) egW += 16;
    }
    if (wRc === 2 && ((_evWR[0] >> 3) === (_evWR[1] >> 3) || (_evWR[0] & 7) === (_evWR[1] & 7))) {
      const a = _evWR[0], b = _evWR[1], step = (a >> 3) === (b >> 3) ? (b > a ? 1 : -1) : (b > a ? 8 : -8);
      let clear = true; for (let k = a + step; k !== b; k += step) { if (board[k]) { clear = false; break; } }
      if (clear) { mgW += 14; egW += 10; }
    }
    for (let i = 0; i < bRc; i++) {
      const sq = _evBR[i], r = sq >> 3, c = sq & 7;
      if (!_evBPf[c]) { mgW -= _evWPf[c] ? 12 : 22; egW -= _evWPf[c] ? 6 : 12; }
      if (r === 6 && ((wk >> 3) === 7 || wOn2nd)) { mgW -= 18; egW -= 28; }
      if (bPassFiles[c] && r < bPassFiles[c] - 1) egW -= 22;
      if (wPassFiles[c] && r > wPassFiles[c] - 1) egW -= 16;
    }
    if (bRc === 2 && ((_evBR[0] >> 3) === (_evBR[1] >> 3) || (_evBR[0] & 7) === (_evBR[1] & 7))) {
      const a = _evBR[0], b = _evBR[1], step = (a >> 3) === (b >> 3) ? (b > a ? 1 : -1) : (b > a ? 8 : -8);
      let clear = true; for (let k = a + step; k !== b; k += step) { if (board[k]) { clear = false; break; } }
      if (clear) { mgW -= 14; egW -= 10; }
    }

    if (wk >= 0 && (wk >> 3) >= 6) { for (let df = -1; df <= 1; df++) { const f = (wk & 7) + df; if (f < 0 || f > 7) continue; const p1 = board[48 + f], p2 = board[40 + f]; if (p1 && p1.c === 'w' && p1.t === 'p') mgW += 12; else if (p2 && p2.c === 'w' && p2.t === 'p') mgW += 6; else if (!_evWPf[f]) mgW -= _evBPf[f] ? 12 : 22; } }
    if (bk >= 0 && (bk >> 3) <= 1) { for (let df = -1; df <= 1; df++) { const f = (bk & 7) + df; if (f < 0 || f > 7) continue; const p1 = board[8 + f], p2 = board[16 + f]; if (p1 && p1.c === 'b' && p1.t === 'p') mgW -= 12; else if (p2 && p2.c === 'b' && p2.t === 'p') mgW -= 6; else if (!_evBPf[f]) mgW += _evWPf[f] ? 12 : 22; } }
    if (phase >= 18) { if (wQMoved && wMinorsHome >= 3) mgW -= 18; if (bQMoved && bMinorsHome >= 3) mgW += 18; if (st.castling.wK || st.castling.wQ) mgW += 12; if (st.castling.bK || st.castling.bQ) mgW -= 12; }
    const pC = Math.min(24, phase);
    if (pC <= 6 && wk >= 0 && bk >= 0 && Math.abs(wm - bm) >= 400) {
      const dist = _sqManh(wk, bk);
      if (wm > bm) egW += _centerDist(bk) * 14 + (14 - dist) * 5;
      else egW -= _centerDist(wk) * 14 + (14 - dist) * 5;
    }
    const scoreW = ((mgW * pC + egW * (24 - pC)) / 24) | 0;
    return (st.turn === 'w' ? scoreW : -scoreW) + 10;
  }

  const _emptyHist = new Int32Array(4096);
  const chessCreateSearchCtx = (timeMs, contempt = 0) => ({ deadline: performance.now() + Math.max(20, timeMs || 250), nodes: 0, aborted: false, contempt, killers: Array.from({ length: 64 }, () => [0, 0]), history: [new Int32Array(4096), new Int32Array(4096)], counterMoves: new Uint16Array(4096), repStack: [] });
  function chessScoreMove(st, m, ttPacked, cmPacked, killers, histArr) {
    const packed = chessPackMove(m);
    if (packed === ttPacked) return 2000000;
    if (m.promo) return 1500000 + (CHESS_PIECE_VAL[m.promo] || 0) + (m.cap ? 500 : 0);
    if (m.cap) {
      const vic = m.ep ? 100 : (CHESS_PIECE_VAL[st.board[m.to]?.t || 'p'] || 0), att = CHESS_PIECE_VAL[st.board[m.from]?.t || 'p'] || 0;
      if (vic >= att) return 1000000 + vic * 10 - att;
      const see = chessSEE(st, m); return see >= 0 ? 900000 + see + vic : -200000 + see;
    }
    if (packed === killers[0]) return 500000; if (packed === killers[1]) return 480000;
    if (cmPacked && packed === cmPacked) return 460000;
    if (m.castle) return 200000;
    return histArr[(m.from << 6) | m.to];
  }
  function chessOrderMovesCtx(st, moves, ttPacked, cmPacked, ply, ctx) {
    if (moves.length <= 1) return moves;
    const killers = (ctx && ctx.killers[ply]) || [0, 0], histArr = (ctx && ctx.history[st.turn === 'w' ? 0 : 1]) || _emptyHist;
    const scores = new Int32Array(moves.length);
    for (let i = 0; i < moves.length; i++) scores[i] = chessScoreMove(st, moves[i], ttPacked, cmPacked, killers, histArr);
    const idxs = moves.map((_, i) => i); idxs.sort((a, b) => scores[b] - scores[a]); return idxs.map((i) => moves[i]);
  }
  function chessOrderMoves(board, moves) {
    return moves.sort((a, b) => {
      const sa = (a.cap ? 10 * (CHESS_PIECE_VAL[board[a.to]?.t || 'p'] || 0) - (CHESS_PIECE_VAL[board[a.from]?.t || 'p'] || 0) + 1000 : 0) + (a.promo ? (CHESS_PIECE_VAL[a.promo] || 0) + 900 : 0) + (a.castle ? 60 : 0);
      const sb = (b.cap ? 10 * (CHESS_PIECE_VAL[board[b.to]?.t || 'p'] || 0) - (CHESS_PIECE_VAL[board[b.from]?.t || 'p'] || 0) + 1000 : 0) + (b.promo ? (CHESS_PIECE_VAL[b.promo] || 0) + 900 : 0) + (b.castle ? 60 : 0);
      return sb - sa;
    });
  }
  function chessFindMateInOne(st) {
    const us = st.turn, them = us === 'w' ? 'b' : 'w', legal = chessLegalMoves(st);
    for (let i = 0; i < legal.length; i++) { const m = legal[i], u = chessMakeInPlace(st, m); const mate = chessIsAttacked(st.board, st.kingSq[them], us) && !chessLegalMoves(st).length; chessUnmakeInPlace(st, u); if (mate) return m; }
    return null;
  }
  function chessIsRepetition(st, ctx) {
    const hi = st.hashHi >>> 0, lo = st.hashLo >>> 0, stack = ctx.repStack;
    for (let i = stack.length - 4; i >= 0; i -= 2) { if (stack[i] === hi && stack[i + 1] === lo) return true; if ((stack.length - 2 - i) >= st.halfmove * 2) break; }
    return false;
  }
  function chessQuiesce(st, alpha, beta, ply, qDepth, ctx) {
    if ((++ctx.nodes & 1023) === 0 && performance.now() > ctx.deadline) { ctx.aborted = true; return 0; }
    if (ctx.aborted) return 0;
    const us = st.turn, them = us === 'w' ? 'b' : 'w', inCheck = chessIsAttacked(st.board, st.kingSq[us], them);
    let standPat = -CHESS_MATE;
    if (!inCheck) { standPat = chessEvaluate(st); if (standPat >= beta) return beta; if (standPat > alpha) alpha = standPat; if (qDepth <= 0) return alpha; }
    else if (ply >= 56) return chessEvaluate(st);
    const moves = chessOrderMovesCtx(st, chessLegalMoves(st, !inCheck), 0, 0, ply, ctx);
    if (inCheck && !moves.length) return -CHESS_MATE + ply;
    for (let i = 0; i < moves.length; i++) {
      const m = moves[i];
      if (!inCheck && !m.promo) { const vic = m.ep ? 100 : (CHESS_PIECE_VAL[st.board[m.to]?.t || 'p'] || 0); if (standPat + vic + 200 < alpha || chessSEE(st, m) < 0) continue; }
      const u = chessMakeInPlace(st, m), score = -chessQuiesce(st, -beta, -alpha, ply + 1, qDepth - 1, ctx); chessUnmakeInPlace(st, u);
      if (ctx.aborted) return 0; if (score >= beta) return beta; if (score > alpha) alpha = score;
    }
    return alpha;
  }
  const chessScoreToTT = (s, ply) => (s > CHESS_MATE_BOUND ? s + ply : s < -CHESS_MATE_BOUND ? s - ply : s);
  const chessScoreFromTT = (s, ply) => (s > CHESS_MATE_BOUND ? s - ply : s < -CHESS_MATE_BOUND ? s + ply : s);
  function chessAlphaBeta(st, depth, ply, alpha, beta, useQuiesce, ctx, allowNull = true, prevKey = -1) {
    if ((++ctx.nodes & 1023) === 0 && performance.now() > ctx.deadline) { ctx.aborted = true; return 0; }
    if (ctx.aborted) return 0;
    if (ply > 0) { if (st.halfmove >= 100 || chessIsRepetition(st, ctx)) return (ply & 1) ? ctx.contempt : -ctx.contempt; if (chessInsufficient(st.board)) return 0; }
    const us = st.turn, them = us === 'w' ? 'b' : 'w', inCheck = chessIsAttacked(st.board, st.kingSq[us], them);
    if (inCheck && ply < 40) depth++;
    if (depth <= 0) return useQuiesce ? chessQuiesce(st, alpha, beta, ply, 6, ctx) : chessEvaluate(st);
    const origAlpha = alpha, isPV = (beta - alpha) > 1, hi = st.hashHi >>> 0, lo = st.hashLo >>> 0, ttIdx = chessTT.probe(hi, lo);
    let ttMove = 0;
    if (ttIdx >= 0) {
      ttMove = chessTT.move[ttIdx];
      if (!isPV && ply > 0 && chessTT.depth[ttIdx] >= depth) {
        const ts = chessScoreFromTT(chessTT.score[ttIdx], ply), flag = chessTT.flag[ttIdx];
        if (flag === CHESS_TT_EXACT || (flag === CHESS_TT_LOWER && ts >= beta) || (flag === CHESS_TT_UPPER && ts <= alpha)) return ts;
      }
    }
    let staticEval = 0, staticEvalValid = false;
    if (!inCheck && !isPV && ply > 0 && Math.abs(beta) < CHESS_MATE_BOUND) {
      staticEval = chessEvaluate(st); staticEvalValid = true;
      if (depth <= 2 && staticEval - 95 * depth >= beta) return staticEval;
      if (allowNull && depth >= 3 && staticEval >= beta && chessHasNonPawnMaterial(st, us)) {
        const R = depth >= 6 ? 3 : 2, nu = chessMakeNullMove(st); ctx.repStack.push(st.hashHi >>> 0, st.hashLo >>> 0);
        const ns = -chessAlphaBeta(st, depth - 1 - R, ply + 1, -beta, -beta + 1, useQuiesce, ctx, false, -1);
        ctx.repStack.pop(); ctx.repStack.pop(); chessUnmakeNullMove(st, nu);
        if (ctx.aborted) return 0; if (ns >= beta && ns < CHESS_MATE_BOUND) return beta;
      }
    }
    const legal = chessLegalMoves(st); if (!legal.length) return inCheck ? (-CHESS_MATE + ply) : 0;
    const cmMove = prevKey >= 0 ? ctx.counterMoves[prevKey] : 0;
    const ordered = chessOrderMovesCtx(st, legal, ttMove, cmMove, ply, ctx);
    let bestScore = -CHESS_MATE - 1, bestPacked = 0; const histIdx = us === 'w' ? 0 : 1;
    for (let i = 0; i < ordered.length; i++) {
      const m = ordered[i], packed = chessPackMove(m), isQuiet = !m.cap && !m.promo, curKey = (m.from << 6) | m.to;
      const u = chessMakeInPlace(st, m); ctx.repStack.push(st.hashHi >>> 0, st.hashLo >>> 0);
      const placed = st.board[m.to];
      const ext = (placed && placed.t === 'p' && (us === 'w' ? (m.to >> 3) === 1 : (m.to >> 3) === 6) && ply < 40) ? 1 : 0;
      const givesCheck = chessIsAttacked(st.board, st.kingSq[them], us);
      // Depth-1 futility pruning on clearly hopeless quiet moves
      if (i > 0 && depth === 1 && !inCheck && !isPV && !givesCheck && !ext && isQuiet && staticEvalValid && Math.abs(alpha) < CHESS_MATE_BOUND && staticEval + 180 <= alpha) {
        ctx.repStack.pop(); ctx.repStack.pop(); chessUnmakeInPlace(st, u);
        continue;
      }
      let score;
      if (i === 0) score = -chessAlphaBeta(st, depth - 1 + ext, ply + 1, -beta, -alpha, useQuiesce, ctx, true, curKey);
      else {
        let red = (depth >= 3 && i >= 3 && isQuiet && !inCheck && !givesCheck && !ext && packed !== ctx.killers[ply][0] && packed !== ctx.killers[ply][1] && packed !== cmMove) ? ((i >= 10 && depth >= 5) ? 2 : 1) : 0;
        score = -chessAlphaBeta(st, depth - 1 - red + ext, ply + 1, -alpha - 1, -alpha, useQuiesce, ctx, true, curKey);
        if (red > 0 && score > alpha && !ctx.aborted) score = -chessAlphaBeta(st, depth - 1 + ext, ply + 1, -alpha - 1, -alpha, useQuiesce, ctx, true, curKey);
        if (score > alpha && score < beta && !ctx.aborted) score = -chessAlphaBeta(st, depth - 1 + ext, ply + 1, -beta, -alpha, useQuiesce, ctx, true, curKey);
      }
      ctx.repStack.pop(); ctx.repStack.pop(); chessUnmakeInPlace(st, u);
      if (ctx.aborted) return 0;
      if (score > bestScore) {
        bestScore = score; bestPacked = packed;
        if (score > alpha) {
          alpha = score;
          if (alpha >= beta) {
            if (isQuiet) {
              if (ctx.killers[ply][0] !== packed) { ctx.killers[ply][1] = ctx.killers[ply][0]; ctx.killers[ply][0] = packed; }
              if (prevKey >= 0) ctx.counterMoves[prevKey] = packed;
              ctx.history[histIdx][curKey] = Math.min(300000, ctx.history[histIdx][curKey] + depth * depth);
            }
            break;
          }
        }
      }
    }
    chessTT.store(hi, lo, depth, bestScore <= origAlpha ? CHESS_TT_UPPER : bestScore >= beta ? CHESS_TT_LOWER : CHESS_TT_EXACT, chessScoreToTT(bestScore, ply), bestPacked);
    return bestScore;
  }
  function chessExtractPV(st, maxLen = 6) {
    const work = chessCloneState(st), seen = new Set(), pv = [];
    for (let i = 0; i < maxLen; i++) {
      const key = `${work.hashHi}:${work.hashLo}`; if (seen.has(key)) break; seen.add(key);
      const idx = chessTT.probe(work.hashHi >>> 0, work.hashLo >>> 0); if (idx < 0 || !chessTT.move[idx]) break;
      const pk = chessTT.move[idx], from = pk & 63, to = (pk >> 6) & 63, promo = CHESS_PROMO_DECODE[(pk >> 12) & 7];
      const legal = chessLegalMoves(work), mv = legal.find((m) => m.from === from && m.to === to && (m.promo || null) === (promo || null)); if (!mv) break;
      const before = chessCloneState(work); chessMakeInPlace(work, mv);
      pv.push({ from: mv.from, to: mv.to, promo: mv.promo || null, san: chessMoveSAN(before, mv, legal, work) });
    }
    return pv;
  }
  function chessSeedRepStack(st, historyStates = null) {
    const stack = [];
    if (historyStates?.length) {
      for (let i = 0; i < historyStates.length; i++) {
        const hs = historyStates[i]; if (hs.hashHi == null) chessComputeHash(hs);
        if (i === historyStates.length - 1 && (hs.hashHi >>> 0) === (st.hashHi >>> 0) && (hs.hashLo >>> 0) === (st.hashLo >>> 0)) continue;
        stack.push(hs.hashHi >>> 0, hs.hashLo >>> 0);
      }
    }
    stack.push(st.hashHi >>> 0, st.hashLo >>> 0); return stack;
  }
  function chessSearchRootDepth(work, ordered, d, multiPV, useQuiesce, ctx, lastScore) {
    const scored = []; let alpha = -CHESS_MATE - 1;
    for (let i = 0; i < ordered.length; i++) {
      const m = ordered[i], curKey = (m.from << 6) | m.to, u = chessMakeInPlace(work, m);
      ctx.repStack.push(work.hashHi >>> 0, work.hashLo >>> 0);
      let score;
      if (i === 0 && multiPV === 1 && d >= 4 && Math.abs(lastScore) < CHESS_MATE_BOUND) {
        let delta = 45, lo = lastScore - delta, hi = lastScore + delta;
        while (true) {
          score = -chessAlphaBeta(work, d - 1, 1, -hi, -lo, useQuiesce, ctx, true, curKey);
          if (ctx.aborted) break;
          if (score <= lo && delta <= 400) { delta *= 2; lo = Math.max(-CHESS_MATE - 1, lastScore - delta); continue; }
          if (score >= hi && delta <= 400) { delta *= 2; hi = Math.min(CHESS_MATE + 1, lastScore + delta); continue; }
          if (score <= lo || score >= hi) score = -chessAlphaBeta(work, d - 1, 1, -CHESS_MATE - 1, CHESS_MATE + 1, useQuiesce, ctx, true, curKey);
          break;
        }
      } else if (i < multiPV || d <= 1) {
        score = -chessAlphaBeta(work, d - 1, 1, -CHESS_MATE - 1, CHESS_MATE + 1, useQuiesce, ctx, true, curKey);
      } else if (multiPV === 1) {
        score = -chessAlphaBeta(work, d - 1, 1, -alpha - 1, -alpha, useQuiesce, ctx, true, curKey);
        if (score > alpha && !ctx.aborted) score = -chessAlphaBeta(work, d - 1, 1, -CHESS_MATE - 1, -alpha, useQuiesce, ctx, true, curKey);
      } else {
        const bound = scored.length >= multiPV ? scored[multiPV - 1].score : alpha;
        score = -chessAlphaBeta(work, d - 1, 1, -bound - 1, -bound, useQuiesce, ctx, true, curKey);
        if (score > bound && !ctx.aborted) score = -chessAlphaBeta(work, d - 1, 1, -CHESS_MATE - 1, -bound, useQuiesce, ctx, true, curKey);
      }
      ctx.repStack.pop(); ctx.repStack.pop(); chessUnmakeInPlace(work, u);
      if (ctx.aborted) return null;
      scored.push({ move: m, score });
      if (score > alpha) { alpha = score; if (multiPV > 1 && scored.length > 1) scored.sort((a, b) => b.score - a.score); }
      else if (multiPV > 1 && scored.length >= multiPV && score > scored[multiPV - 1].score) scored.sort((a, b) => b.score - a.score);
    }
    scored.sort((a, b) => b.score - a.score);
    return scored;
  }
  function chessBuildAnalyzeResult(st, legal, work, lastComplete, multiPV, lastDepth, nodes) {
    const pvLine = lastComplete.length ? chessExtractPV(work, 6) : [];
    const results = lastComplete.map((x, idx) => {
      if (idx === 0) return { move: x.move, score: x.score, pv: pvLine };
      if (idx >= multiPV) return { move: x.move, score: x.score, pv: [] };
      const tmp = chessCloneState(st); chessMakeInPlace(tmp, x.move);
      const u = chessMakeInPlace(work, x.move), tail = chessExtractPV(work, 5); chessUnmakeInPlace(work, u);
      return { move: x.move, score: x.score, pv: [{ from: x.move.from, to: x.move.to, promo: x.move.promo || null, san: chessMoveSAN(st, x.move, legal, tmp) }, ...tail] };
    });
    return { best: results[0] || null, moves: results, depth: lastDepth, nodes };
  }
  function chessAnalyzePosition(st, opts = {}) {
    const legal = chessLegalMoves(st); if (!legal.length) return { best: null, moves: [], depth: 0, nodes: 0 };
    const work = chessCloneState(st), maxDepth = opts.depth || 4, multiPV = Math.min(opts.multiPV || 1, legal.length), useQuiesce = opts.quiesce !== false;
    const ctx = chessCreateSearchCtx(opts.timeMs || 200, opts.contempt || 0); ctx.repStack = chessSeedRepStack(work, opts.historyStates);
    chessTT.gen = ((chessTT.gen + 1) & 255) || 1;
    let lastComplete = null, lastDepth = 0, lastScore = 0;
    const ttRoot = chessTT.probe(work.hashHi >>> 0, work.hashLo >>> 0);
    let ordered = chessOrderMovesCtx(work, legal.slice(), ttRoot >= 0 ? chessTT.move[ttRoot] : 0, 0, 0, ctx);
    for (let d = 1; d <= maxDepth; d++) {
      const scored = chessSearchRootDepth(work, ordered, d, multiPV, useQuiesce, ctx, lastScore);
      if (!scored) break;
      lastComplete = scored; lastDepth = d; lastScore = scored[0].score; ordered = scored.map((x) => x.move);
      chessTT.store(work.hashHi >>> 0, work.hashLo >>> 0, d, CHESS_TT_EXACT, chessScoreToTT(lastScore, 0), chessPackMove(scored[0].move));
      if (multiPV === 1 && (lastScore === CHESS_MATE - 1 || (lastScore > CHESS_MATE_BOUND && d >= 2))) break;
      if (performance.now() > ctx.deadline) break;
    }
    if (!lastComplete) lastComplete = ordered.map((m) => ({ move: m, score: 0 }));
    return chessBuildAnalyzeResult(st, legal, work, lastComplete, multiPV, lastDepth, ctx.nodes);
  }
  function chessAnalyzePositionAsync(st, opts, onProgress, onDone) {
    const legal = chessLegalMoves(st);
    if (!legal.length) { onDone({ best: null, moves: [], depth: 0, nodes: 0 }); return; }
    const work = chessCloneState(st), maxDepth = opts.depth || 12, multiPV = Math.min(opts.multiPV || 1, legal.length), useQuiesce = opts.quiesce !== false;
    const ctx = chessCreateSearchCtx(opts.timeMs || 1500, opts.contempt || 0); ctx.repStack = chessSeedRepStack(work, opts.historyStates);
    chessTT.gen = ((chessTT.gen + 1) & 255) || 1;
    let lastComplete = null, lastDepth = 0, lastScore = 0;
    const ttRoot = chessTT.probe(work.hashHi >>> 0, work.hashLo >>> 0);
    let ordered = chessOrderMovesCtx(work, legal.slice(), ttRoot >= 0 ? chessTT.move[ttRoot] : 0, 0, 0, ctx);
    const runDepth = (d) => {
      if (opts.isCancelled?.()) return;
      const scored = chessSearchRootDepth(work, ordered, d, multiPV, useQuiesce, ctx, lastScore);
      if (opts.isCancelled?.()) return;
      if (scored) {
        lastComplete = scored; lastDepth = d; lastScore = scored[0].score; ordered = scored.map((x) => x.move);
        chessTT.store(work.hashHi >>> 0, work.hashLo >>> 0, d, CHESS_TT_EXACT, chessScoreToTT(lastScore, 0), chessPackMove(scored[0].move));
        if (onProgress) onProgress(d);
      }
      const done = !scored || ctx.aborted || d >= maxDepth || performance.now() > ctx.deadline || (multiPV === 1 && (lastScore === CHESS_MATE - 1 || (lastScore > CHESS_MATE_BOUND && d >= 2)));
      if (done) {
        if (!lastComplete) lastComplete = ordered.map((m) => ({ move: m, score: 0 }));
        onDone(chessBuildAnalyzeResult(st, legal, work, lastComplete, multiPV, lastDepth, ctx.nodes));
      } else {
        setTimeout(() => runDepth(d + 1), 0);
      }
    };
    setTimeout(() => runDepth(1), 0);
  }
  function chessChooseBotMove(st, cfg, historyStates = null) {
    const legal = chessLegalMoves(st); if (!legal.length) return null; if (legal.length === 1) return legal[0];
    const bookMv = chessPickBookMove(st, cfg); if (bookMv) return bookMv;
    const res = chessAnalyzePosition(st, { depth: cfg.depth || 4, timeMs: cfg.timeMs || 260, multiPV: Math.max(1, Math.min(legal.length, cfg.topPool || 1)), quiesce: cfg.quiesce !== false, contempt: cfg.contempt || 0, historyStates });
    const scored = res.moves; if (!scored?.length) return legal[0];
    if (cfg.blunderPct && Math.random() < cfg.blunderPct) {
      const safe = scored.filter((x) => x.score > -CHESS_MATE_BOUND), src = safe.length >= 2 ? safe : scored;
      if ((cfg.elo || 0) <= 500 && src.length > 2 && Math.random() < 0.55) { const half = src.slice(Math.min(1, src.length - 1), Math.min(src.length, 10)); return half[Math.floor(Math.random() * half.length)].move; }
      const pool = src.slice(0, Math.min(src.length, cfg.topPool || 4)); return pool[Math.floor(Math.random() * pool.length)].move;
    }
    if (cfg.noise) { const close = scored.filter((x) => scored[0].score - x.score <= cfg.noise); if (close.length > 1) return close[Math.floor(Math.random() * close.length)].move; }
    return scored[0].move;
  }
  const CHESS_REVIEW_LABELS = ['Brilliant', 'Great', 'Best', 'Excellent', 'Good', 'Book', 'Forced', 'Inaccuracy', 'Mistake', 'Miss', 'Blunder'];
  const chessCpToWinPct = (s) => s >= CHESS_MATE_BOUND ? 100 : s <= -CHESS_MATE_BOUND ? 0 : 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamp(s, -2500, 2500))) - 1);
  const chessMoveAccuracyFromWinLoss = (wl) => Math.round(clamp(103.1668 * Math.exp(-0.04354 * Math.max(0, wl)) - 3.1669, 0, 100));
  const chessEstimatePerfElo = (acc, acpl) => {
    if (acc >= 98 && acpl <= 10) return 2600;
    const fromAcc = 150 + Math.pow(clamp(acc, 0, 100) / 100, 2.5) * 2400;
    const fromCp = 2550 - Math.min(2150, Math.sqrt(Math.max(0, acpl)) * 118);
    return Math.round(clamp(Math.min(fromAcc, fromCp + 350) * 0.45 + fromCp * 0.55, 250, 2700) / 25) * 25;
  };
  const chessMateDistance = (s) => s >= CHESS_MATE_BOUND ? Math.max(1, Math.ceil((CHESS_MATE - s) / 2)) : s <= -CHESS_MATE_BOUND ? -Math.max(1, Math.ceil((CHESS_MATE + s) / 2)) : 0;
  const chessReviewEvalText = (s) => { const md = chessMateDistance(s); if (md > 0) return `M${md}`; if (md < 0) return `−M${-md}`; const p = s / 100; return `${p >= 0 ? '+' : ''}${p.toFixed(1)}`; };
  const chessSquareNamePiece = (t) => ({ p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' })[t] || 'piece';
  const chessReviewIcon = (l) => ({ Brilliant: '!!', Great: '!', Best: '★', Excellent: '✓', Good: '·', Book: '📖', Forced: '→', Inaccuracy: '?!', Mistake: '?', Miss: '×', Blunder: '??' })[l] || '·';
  function chessReviewMoveSan(st, move, legal) { const after = chessCloneState(st); chessMakeInPlace(after, move); return chessMoveSAN(st, move, legal, after); }
  function chessDetectFork(stateAfter, sq, color) {
    const piece = stateAfter.board[sq]; if (!piece || piece.c !== color) return [];
    const opp = color === 'w' ? 'b' : 'w', r = sq >> 3, c = sq & 7, hit = [];
    const check = (tr, tc) => {
      if (tr < 0 || tr >= 8 || tc < 0 || tc >= 8) return;
      const tsq = tr * 8 + tc, tp = stateAfter.board[tsq]; if (!tp || tp.c !== opp) return;
      if (tp.t === 'k' || tp.t === 'q' || tp.t === 'r' || (CHESS_PIECE_VAL[tp.t] || 0) > (CHESS_PIECE_VAL[piece.t] || 0) || (tp.t !== 'p' && !chessIsAttacked(stateAfter.board, tsq, opp))) hit.push({ sq: tsq, t: tp.t });
    };
    if (piece.t === 'n') { for (const [dr, dc] of CHESS_KNIGHT_DIRS) check(r + dr, c + dc); }
    else if (piece.t === 'p') { const d = color === 'w' ? -1 : 1; check(r + d, c - 1); check(r + d, c + 1); }
    else { const dirs = piece.t === 'b' ? CHESS_BISHOP_DIRS : piece.t === 'r' ? CHESS_ROOK_DIRS : CHESS_KING_DIRS; for (const [dr, dc] of dirs) { let nr = r + dr, nc = c + dc; while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) { const tp = stateAfter.board[nr * 8 + nc]; if (tp) { if (tp.c === opp) check(nr, nc); break; } nr += dr; nc += dc; } } }
    return hit.length >= 2 ? hit : [];
  }
  function chessFindHangingAfter(stateAfter, color) {
    const worst = { sq: -1, t: null, loss: 0, bySan: '' }, legalOpp = chessLegalMoves(stateAfter, true); let fullLegal = null;
    for (let i = 0; i < legalOpp.length; i++) {
      const m = legalOpp[i], victim = m.ep ? 'p' : stateAfter.board[m.to]?.t; if (!victim || victim === 'p') continue;
      const gain = chessSEE(stateAfter, m);
      if (gain >= 220 && gain > worst.loss) { if (!fullLegal) fullLegal = chessLegalMoves(stateAfter); worst.sq = m.to; worst.t = victim; worst.loss = gain; worst.bySan = chessReviewMoveSan(stateAfter, m, fullLegal); }
    }
    return worst.sq >= 0 ? worst : null;
  }
  function chessIsTrueSacrifice(before, played, after, winLoss, winAfter, isForcedRecap) {
    if (isForcedRecap || winAfter < 42 || winLoss > 2.2) return null;
    const moving = before.board[played.from]; if (!moving || moving.t === 'p' || moving.t === 'k') return null;
    const replies = chessLegalMoves(after); if (!replies.length) return null;
    const oppTakes = replies.filter((m) => m.to === played.to);
    if (oppTakes.length) { const capVal = played.ep ? 100 : (CHESS_PIECE_VAL[before.board[played.to]?.t] || 0); if (Math.max(...oppTakes.map((m) => chessSEE(after, m))) - capVal >= 180) return { kind: 'direct', piece: moving.t, sq: played.to }; }
    const h = chessFindHangingAfter(after, moving.c);
    return h && h.loss >= 260 ? { kind: 'counter', piece: h.t, sq: h.sq, bySan: h.bySan } : null;
  }
  function chessBuildCoachCommentary(ctx) {
    const { label, color, san, bestSan, beforeState, afterState, played, best, scoreAfter, winLoss, bestGapWin, mateBefore, mateAfter, openingName, openingEco, sacInfo } = ctx;
    const opp = color === 'w' ? 'b' : 'w';
    if (label === 'Forced') return `Only legal move — ${san} is forced here.`;
    if (label === 'Book') return `Book move in the ${openingEco ? `${openingName} [${openingEco}]` : openingName}. Keep developing smoothly and fighting for the center.`;
    if (!chessLegalMoves(afterState).length && chessIsAttacked(afterState.board, afterState.kingSq[opp], color)) return `Checkmate! ${san} ends the game.`;
    if (mateAfter > 0 && label === 'Best') return `Forced mate in ${mateAfter}! ${san} keeps up a decisive attack.`;
    if (mateAfter < 0) return mateBefore < 0 ? `Still facing mate in ${-mateAfter}; ${bestSan} held out longer.` : `Allows a forced checkmate in ${-mateAfter}! ${bestSan} kept the king alive.`;
    if (mateBefore > 0 && mateAfter <= 0) return `Missed a forced mate in ${mateBefore} with ${bestSan}!`;
    if (label === 'Brilliant') return sacInfo?.kind === 'counter' ? `Brilliant counter-attack! ${san} ignores the hanging ${chessSquareNamePiece(sacInfo.piece)} on ${chessSqName(sacInfo.sq)} to seize control.` : `Brilliant ${chessSquareNamePiece(sacInfo?.piece || beforeState.board[played.from]?.t)} sacrifice! ${san} gives up material to keep a crushing position.`;
    if (label === 'Great') return `Great find! ${san} was the only move keeping your advantage (next best lost ${Math.round(bestGapWin)}% win chance).`;
    if (label === 'Best' || label === 'Excellent') {
      const fk = chessDetectFork(afterState, played.to, color); if (fk.length >= 2) return `${san} is a strong fork attacking the ${fk.slice(0, 2).map((x) => chessSquareNamePiece(x.t)).join(' and ')}!`;
      if (played.castle) return `${san} tucks your king away safely and connects the rooks.`;
      if (played.promo) return `Promotes a pawn into a ${chessSquareNamePiece(played.promo)}!`;
      if (played.cap && chessSEE(beforeState, played) >= 250) return `Sharp capture! ${san} wins clean material.`;
      if (label === 'Best') return scoreAfter <= -250 ? `Top defensive choice — ${san} puts up the best resistance here.` : `Top engine choice — ${san} keeps maximum pressure in this position.`;
      return `Strong move. ${san} keeps almost the exact same evaluation as ${bestSan}.`;
    }
    if (label === 'Miss' || label === 'Blunder' || label === 'Mistake' || label === 'Inaccuracy') {
      const hanging = chessFindHangingAfter(afterState, color), bAfter = chessCloneState(beforeState); chessMakeInPlace(bAfter, best);
      const bFork = chessDetectFork(bAfter, best.to, color);
      if (bFork.length >= 2) return `${label === 'Miss' ? 'You missed' : 'There was'} a fork with ${bestSan}, attacking the ${bFork.slice(0, 2).map((x) => chessSquareNamePiece(x.t)).join(' and ')}!`;
      if (hanging && (label === 'Blunder' || label === 'Mistake')) return `Leaves your ${chessSquareNamePiece(hanging.t)} on ${chessSqName(hanging.sq)} vulnerable to ${hanging.bySan}. ${bestSan} was much safer.`;
      if (best.cap) { const tgt = beforeState.board[best.to]?.t || (best.ep ? 'p' : ''); if (tgt && chessSEE(beforeState, best) >= 100) return `${label === 'Miss' ? 'Missed' : 'Overlooked'} winning the ${chessSquareNamePiece(tgt)} on ${chessSqName(best.to)} with ${bestSan}.`; }
      const mp = beforeState.board[played.from];
      if (mp?.t === 'k' && !played.castle && (color === 'w' ? (beforeState.castling.wK || beforeState.castling.wQ) : (beforeState.castling.bK || beforeState.castling.bQ))) return `Moving the king gave up castling rights. ${bestSan} kept your king safer.`;
      if (best.castle) return `Castling (${bestSan}) would have secured your king and brought the rook into play.`;
      if (label === 'Miss') return `Your opponent gave you a chance, and ${bestSan} punished it best.`;
      if (label === 'Blunder') return `Big swing (−${Math.round(winLoss)}% win chance). ${bestSan} keeps things far more solid.`;
      if (label === 'Mistake') return `Gives up ground (−${Math.round(winLoss)}% win chance). Prefer ${bestSan} here.`;
      return `Slightly imprecise. ${bestSan} fights more actively for the position.`;
    }
    return `${san} is solid and keeps the game moving in the right direction.`;
  }
