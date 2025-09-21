// Pixel art fyrir leikmann - 40x40 pixlar
// Þetta er framan-view á karakter þó leikurinn sé overhead

const PLAYER_SPRITE = [
    // Hver lína er 40 pixlar, hver stafur táknar lit
    // . = gegnsær, B = blár, D = dökkblár, W = hvítur, S = svart/dökkur, P = bleikur (húð)
    "........................................",
    "........................................",
    "........................................",
    "........................................",
    "................SSSSSSSS................",
    "...............SSSSSSSSSS...............",
    "..............SSPPPPPPPPSS..............",
    ".............SSPPPPPPPPPPS..............",
    ".............SPPPWPPPPWPPPS.............",
    ".............SPPPSPPPPSPPPSS............",
    ".............SPPPPPPPPPPPPPSS...........",
    ".............SPPPPSSSSPPPPPPSS..........",
    ".............SPPPPSPPSPPPPPPPSS.........",
    ".............SSPPPSSSSPPPPPPPPSS........",
    "..............SSPPPPPPPPPPPPPSS.........",
    "...............SPPPPPPPPPPPPSS..........",
    "................SSPPPPPPPPSS............",
    ".................SSSSSSSSSS.............",
    "................SSBBBBBBSS..............",
    "...............SSBBBBBBBBSS.............",
    "..............SSBBBBBBBBBBSS............",
    ".............SSBBBBBBBBBBBBSS...........",
    "............SSDDBBBBBBBBBBDDSS..........",
    "............SDDDBBBBBBBBBBDDDSS.........",
    "............SDDDBBBBBBBBBBBDDDS.........",
    "............SDDDBBBBBBBBBBBDDDS.........",
    "............SDDDBBBBBBBBBBBDDDS.........",
    ".............SDDBBBBBBBBBBBDDS..........",
    ".............SSBBBBBBBBBBBBSS...........",
    "..............SSBBBBBBBBBBSS............",
    "..............SSDDDSSSDDDSS.............",
    ".............SSDDDSSSSSDDDS.............",
    ".............SDDDDSSSSDDDDSS............",
    ".............SDDDDSSSSDDDDS.............",
    ".............SSSSSS..SSSSSS.............",
    ".............SSSSSS..SSSSSS.............",
    "........................................",
    "........................................",
    "........................................",
    "........................................"
];

// Farvafnaður fyrir pixel art
const PLAYER_COLORS = {
    '.': null,      // Gegnsær
    'B': '#4a90e2', // Blár (búningur)
    'D': '#2e5a87', // Dökkblár (skuggar)
    'W': '#ffffff', // Hvítur (augu)
    'S': '#2a2a2a', // Svart/dökkur (útlínur, hár)
    'P': '#ffb380'  // Bleikur/húðlitur
};

// Breytum pixel art í nothæft format
function parsePlayerSprite() {
    const pixels = [];
    for (let y = 0; y < PLAYER_SPRITE.length; y++) {
        pixels[y] = [];
        for (let x = 0; x < PLAYER_SPRITE[y].length; x++) {
            const colorCode = PLAYER_SPRITE[y][x];
            pixels[y][x] = PLAYER_COLORS[colorCode] || null;
        }
    }
    return pixels;
}

// Export fyrir game.js
const playerPixels = parsePlayerSprite();