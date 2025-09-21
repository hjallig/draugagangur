// Pixel art fyrir styttu - 40x40 pixlar
// Grá steinstytta sem lítur út eins og dragon eða demon

const STATUE_SPRITE = [
    // G = Grár (stein), D = Dökkgrár, L = Ljósgrár, B = Svartur, R = Rauður, . = gegnsær
    "........................................",
    "........................................",
    "........................................",
    "..............DDDDDDDDDD................",
    "............DDLLLLLLLLLLDD..............",
    "...........DDLLGGGGGGGGLLDD.............",
    "..........DDLGGGGGGGGGGGGLDDD...........",
    ".........DDLGGBRGGGGGRBLGGLDDD..........",
    "........DDLGGBBRGGGGGRBBGGGLDD..........",
    "........DLGGGGGGGGGGGGGGGGGGLDD.........",
    ".......DDLGGGGGGGGGGGGGGGGGGLDDD........",
    "......DDLGGGGDDDDDDDDDDDGGGGGLDD........",
    "......DLGGGDDLLLLLLLLLLLDDGGGGLDD.......",
    ".....DDLGGDDLGGGGGGGGGGGLDGGGGLDD.......",
    ".....DLGGDDLGGGGGGGGGGGGGLDGGGGLDD......",
    ".....DLGDDLGGGGGGGGGGGGGGGLDGGGLDD......",
    ".....DLGDLGGRGGGGGGGGGGGRGGLDGGLDD......",
    ".....DLGDLGRRRGGGGGGGGGRRRGLDGGLDD......",
    ".....DLGDLGRRRGGGGGGGGGRRRGLDDGLDD......",
    ".....DLGDLGGRGGGGGGGGGGGRGGLDGGLDD......",
    ".....DLGDDLGGGGGGGGGGGGGGGGLDGGLDD......",
    ".....DLGGDLGGGGGGGGGGGGGGGGLDGGLDD......",
    ".....DLGGDDLGGGGGGGGGGGGGGLDGGGLDD......",
    ".....DLGGGDLGGGGGGGGGGGGGGLDGGGLDD......",
    ".....DLGGGGDLGGGGGGGGGGGGLDGGGGLDD......",
    ".....DLGGGGGDLGGGGGGGGGGLDGGGGGLDD......",
    "....DDLGGGGGGDLLLLLLLLLLDGGGGGGLDD......",
    "....DLGGGGGGGGGDDDDDDDDDGGGGGGGGLD......",
    "....DLGGGGGGGGGGGGGGGGGGGGGGGGGGLD......",
    "....DLGGGGGGGGGGGGGGGGGGGGGGGGGGLD......",
    "....DLLLGGGGGGGGGGGGGGGGGGGGGGLLLD......",
    "....DDDLLLLLLLLLLLLLLLLLLLLLLLLDDDD.....",
    ".....DDDDDDDDDDDDDDDDDDDDDDDDDDDDD......",
    "......DDDDDDDDDDDDDDDDDDDDDDDDDDDD......",
    ".......DDDDDDDDDDDDDDDDDDDDDDDDDD.......",
    "........DDDDDDDDDDDDDDDDDDDDDDDD........",
    ".........DDDDDDDDDDDDDDDDDDDDDD.........",
    "..........DDDDDDDDDDDDDDDDDDDD..........",
    "...........DDDDDDDDDDDDDDDDDD...........",
    "........................................"
];

// Farvafnaður fyrir styttu
const STATUE_COLORS = {
    '.': null,      // Gegnsær
    'G': '#666666', // Grár (stein)
    'D': '#444444', // Dökkgrár
    'L': '#888888', // Ljósgrár
    'B': '#000000', // Svartur (augu)
    'R': '#990000'  // Dökk rauður (latent augu)
};

// Breytum pixel art í nothæft format
function parseStatueSprite() {
    const pixels = [];
    for (let y = 0; y < STATUE_SPRITE.length; y++) {
        pixels[y] = [];
        for (let x = 0; x < STATUE_SPRITE[y].length; x++) {
            const colorCode = STATUE_SPRITE[y][x];
            pixels[y][x] = STATUE_COLORS[colorCode] || null;
        }
    }
    return pixels;
}

// Export fyrir game.js
const statuePixels = parseStatueSprite();