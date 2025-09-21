// Pixel art fyrir krónu - 40x40 pixlar
// Gull króna með demantar

const CROWN_SPRITE = [
    // Y = Gulur (gold), O = Appelsínugulur (orange), R = Rauður (ruby), W = Hvítur (diamond), . = gegnsær
    "........................................",
    "........................................",
    "........................................",
    "........................................",
    "........................................",
    "........................................",
    "........................................",
    "..............RRRR...RRRR...............",
    ".............RRWWRR.RRWWRR..............",
    ".............RWWWWRRWWWWR..............",
    ".............RWWWWWWWWWWR..............",
    "..............RWWWWWWWRR................",
    "...............RRWWWRR..................",
    "................RRRR....................",
    ".......YYY.......YY.......YYY...........",
    "......YYYYY.....YYYY.....YYYYY..........",
    ".....YYYYYYY...YYYYYY...YYYYYYY.........",
    ".....YYYYYYYY.YYYYYYYY.YYYYYYYY.........",
    ".....YYYYYYYYYYYYYYYYYYYYYYYYYYYYY......",
    ".....OYYYYYYYYYYYYYYYYYYYYYYYYYYYYO.....",
    "....OOYYYYYYYYYYYYYYYYYYYYYYYYYYYYOO....",
    "....OOOYYYYYYYYYYYYYYYYYYYYYYYYYYYYOO...",
    "....OOOOYYYYYYYYYYYYYYYYYYYYYYYYYYOOO...",
    "....OOOOOYYYYYYYYYYYYYYYYYYYYYYYYOOOO...",
    ".....OOOOOOOYYYYYYYYYYYYYYYYOOOOOOO.....",
    ".....OOOOOOOOOOOOOOOOOOOOOOOOOOOOOO.....",
    "......OOOOOOOOOOOOOOOOOOOOOOOOOOOO......",
    ".......OOOOOOOOOOOOOOOOOOOOOOOOOO.......",
    "........OOOOOOOOOOOOOOOOOOOOOOOO........",
    ".........OOOOOOOOOOOOOOOOOOOOOO.........",
    "..........OOOOOOOOOOOOOOOOOOOO..........",
    "...........OOOOOOOOOOOOOOOOOO...........",
    "............OOOOOOOOOOOOOOOO............",
    ".............OOOOOOOOOOOOOO.............",
    "..............OOOOOOOOOOOO..............",
    "........................................",
    "........................................",
    "........................................",
    "........................................",
    "........................................"
];

// Farvafnaður fyrir krónu
const CROWN_COLORS = {
    '.': null,      // Gegnsær
    'Y': '#ffd700', // Gull
    'O': '#ff8c00', // Appelsínugulur (dökkara gull)
    'R': '#dc143c', // Rauður (rúbín)
    'W': '#ffffff'  // Hvítur (demantur)
};

// Breytum pixel art í nothæft format
function parseCrownSprite() {
    const pixels = [];
    for (let y = 0; y < CROWN_SPRITE.length; y++) {
        pixels[y] = [];
        for (let x = 0; x < CROWN_SPRITE[y].length; x++) {
            const colorCode = CROWN_SPRITE[y][x];
            pixels[y][x] = CROWN_COLORS[colorCode] || null;
        }
    }
    return pixels;
}

// Export fyrir game.js
const crownPixels = parseCrownSprite();