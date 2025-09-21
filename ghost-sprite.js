// Pixel art fyrir drauga - 40x40 pixlar
// Hvítur/grár draugur með gegnsæjum áhrifum

const GHOST_SPRITE = [
    // W = Hvítur, G = Ljósgrár, D = Dökkgrár, B = Svart (augu), . = gegnsær
    "........................................",
    "........................................",
    "........................................",
    "........................................",
    "................GGGGGG..................",
    "..............GGWWWWWWGG................",
    "............GGWWWWWWWWWWGG..............",
    "...........GWWWWWWWWWWWWWWG.............",
    "..........GWWWWWWWWWWWWWWWWG............",
    ".........GWWWWWWWWWWWWWWWWWWG...........",
    ".........GWWWWWWWWWWWWWWWWWWG...........",
    "........GWWWBBWWWWWWWWBBWWWWWG..........",
    "........GWWBBBBWWWWWWBBBBWWWWG..........",
    "........GWWBBBBWWWWWWBBBBWWWWG..........",
    "........GWWWBBWWWWWWWWBBWWWWWG..........",
    "........GWWWWWWWWWWWWWWWWWWWWG..........",
    "........GWWWWWWWWWWWWWWWWWWWWG..........",
    "........GWWWWWWWWGGGWWWWWWWWWG..........",
    ".......GGWWWWWWGGDDDGGWWWWWWWGG.........",
    ".......GWWWWWWGDDDDDDDGWWWWWWWG.........",
    ".......GWWWWWWGDDDDDDDGWWWWWWWG.........",
    ".......GWWWWWWWGDDDDDGWWWWWWWWG.........",
    ".......GWWWWWWWWGGGGGWWWWWWWWWG.........",
    ".......GWWWWWWWWWWWWWWWWWWWWWWG.........",
    ".......GWWWWWWWWWWWWWWWWWWWWWWG.........",
    ".......GWWWWWWWWWWWWWWWWWWWWWWG.........",
    ".......GWWWGGWWWWWWWWWWWGGWWWWG.........",
    ".......GWWGGGGWWWWWWWWWGGGGWWWG.........",
    ".......GWGGDDGGWWWWWWWGGDDGGWWG.........",
    ".......GGGDDDDGGWWWWWGGDDDDGGGGG........",
    ".......GGDDDDDDGGWWWGGDDDDDDGGGG........",
    "........GDDDDDDGGWWWGGDDDDDDGG..........",
    "........GGDDDDGGWWWWWGGDDDDGG...........",
    ".........GGGGGGWWWWWWWGGGGGG............",
    "..........GGGGWWWWWWWWWGGGG.............",
    "............GGWWWWWWWWWGG...............",
    "..............GGGGGGGGGG................",
    "........................................",
    "........................................",
    "........................................"
];

// Farvafnaður fyrir drauga
const GHOST_COLORS = {
    '.': null,      // Gegnsær
    'W': 'rgba(255, 255, 255, 0.8)', // Hvítur með gegnsæi
    'G': 'rgba(200, 200, 200, 0.6)', // Ljósgrár með gegnsæi
    'D': 'rgba(150, 150, 150, 0.4)', // Dökkgrár með gegnsæi
    'B': '#000000'  // Svart (augu)
};

// Breytum pixel art í nothæft format
function parseGhostSprite() {
    const pixels = [];
    for (let y = 0; y < GHOST_SPRITE.length; y++) {
        pixels[y] = [];
        for (let x = 0; x < GHOST_SPRITE[y].length; x++) {
            const colorCode = GHOST_SPRITE[y][x];
            pixels[y][x] = GHOST_COLORS[colorCode] || null;
        }
    }
    return pixels;
}

// Export fyrir game.js
const ghostPixels = parseGhostSprite();