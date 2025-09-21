// Pixel art fyrir speed power-up - 40x40 pixlar
// Blátt eldsneyti eða orkusteinn

const SPEED_POWERUP_SPRITE = [
    // B = Blár, L = Ljósblár, D = Dökkblár, W = Hvítur, Y = Gulur, . = gegnsær
    "........................................",
    "........................................",
    "........................................",
    "........................................",
    "........................................",
    "................DDDDDD..................",
    "..............DDLLLLLLDD................",
    "............DDLLLLLLLLLLDD..............",
    "...........DLLLLLLLLLLLLLD..............",
    "..........DLLLLWWWWLLLLLLLD.............",
    ".........DLLLLWWWWWWLLLLLLLLD...........",
    "........DLLLLLWWWYWWWLLLLLLLLD..........",
    ".......DLLLLLLLWWYWWWLLLLLLLLLD.........",
    "......DLLLLLLLLLLWWWLLLLLLLLLLD.........",
    "......DLLLLLLLLLLLLLLLLLLLLLLLD.........",
    ".....DLLLLLLLLLLLLLLLLLLLLLLLLLLD.......",
    ".....DLLLLBBBBBBBBBBBBBBLLLLLLLD.......",
    ".....DLLLBBBBBBBBBBBBBBBBBLLLLLD.......",
    ".....DLLBBBBBBBBBBBBBBBBBBBLLLLD.......",
    ".....DLBBBBBBLLLLLLLLBBBBBBBBLLD.......",
    ".....DLBBBBLLLLLLLLLLLLLBBBBBLD.........",
    ".....DLBBBLLLLLLLLLLLLLLLBBBBLLD........",
    ".....DLBBLLLLLWWWWWLLLLLLLLBBLD.........",
    ".....DLBBLLLLLWWYWWLLLLLLLLBBLD.........",
    ".....DLBBLLLLLWWYWWLLLLLLLLBBLD.........",
    ".....DLBBBLLLLLWWWLLLLLLLLLBBLD.........",
    ".....DLBBBBLLLLLLLLLLLLLLBBBBLD.........",
    ".....DLLBBBBBLLLLLLLLLLLBBBBBLD.........",
    ".....DLLBBBBBBBBBBBBBBBBBBBBLLD.........",
    "......DLLBBBBBBBBBBBBBBBBBBBLLD.........",
    "......DLLLBBBBBBBBBBBBBBBBLLLLD.........",
    ".......DLLLLLBBBBBBBBBBLLLLLLD..........",
    "........DLLLLLLLLLLLLLLLLLLLD...........",
    ".........DLLLLLLLLLLLLLLLLLD............",
    "..........DDLLLLLLLLLLLLLLDD............",
    "............DDDDLLLLLLDDDD..............",
    "................DDDDDD..................",
    "........................................",
    "........................................",
    "........................................"
];

// Farvafnaður fyrir power-up
const POWERUP_COLORS = {
    '.': null,      // Gegnsær
    'B': '#2a5cc7', // Blár
    'L': '#4a90e2', // Ljósblár
    'D': '#1a3a7a', // Dökkblár
    'W': '#ffffff', // Hvítur (ljós)
    'Y': '#ffeb3b'  // Gulur (orka)
};

// Breytum pixel art í nothæft format
function parsePowerupSprite() {
    const pixels = [];
    for (let y = 0; y < SPEED_POWERUP_SPRITE.length; y++) {
        pixels[y] = [];
        for (let x = 0; x < SPEED_POWERUP_SPRITE[y].length; x++) {
            const colorCode = SPEED_POWERUP_SPRITE[y][x];
            pixels[y][x] = POWERUP_COLORS[colorCode] || null;
        }
    }
    return pixels;
}

// Export fyrir game.js
const speedPowerupPixels = parsePowerupSprite();