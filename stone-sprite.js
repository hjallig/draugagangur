// Pixel art fyrir stein - 40x40 pixlar
// Grár steinn með moss og dýpt

// Venjulegur steinn með brúnum á öllum hliðum (fyrir staka steina)
const STONE_SPRITE = [
    // G = Grár (aðal steinn), D = Dökkgrár (skuggi), L = Ljósgrár (hápunktur)
    // M = Moss (grænt), B = Brúnt (mold/óhreinindi), . = gegnsær
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLGDD",
    "DLGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGLGDD",
    "DLGGGGGGGGGGGGGGGGGGGGLGGGGGGGGGGGGMGDD",
    "DLGGGGGGGGGGLLLGGGGGGGLLGGGGGGGGGGGMGDD",
    "DLGGGGGGGGLLLLLLGGGGGLLLLLGGGGGGGGGGGDD",
    "DLGGGGGGGLLLLLLLLLGGLLLLLLLGGGGGGGMMMDD",
    "DLGGGGGGGLLLLLLLLLLLLLLLLLLGGGGGGGMMMDD",
    "DLGGGGGGGGLLLLLLLLLLLLLLLGGGGGGGGGMMMDD",
    "DLGGGGGGGGGGLLLLLLLLLLLLGGGGGGGGGGGGMDD",
    "DLGGGGGGGGGGGGLLLLLLLLLGGGGGGGGGGGGGMDD",
    "DLGGGGGMMMGGGGGGLLLLLLGGGGGGGGGGGGGGMDD",
    "DLGGGGMMMMGGGGGGGGLLGGGGGGGGGBGGGGGGGDD",
    "DLGGGMMMMMMGGGGGGGGGGGGGGGGGGBBBGGGGGDD",
    "DLGGGMMMMMGGGGGGGGGGGGGGGGGGGGBGGGGGGDD",
    "DLGGGGMMMMGGGGGGGGGGGGGGGGGGGGGGGGGGGDD",
    "DLGGGGGGMGGGGGGGGGGGDDDGGGGGGGGGGGGGGDD",
    "DLGGGGGGGGGGGGGGGGGDDDDDGGGGGGGGGGGGGDD",
    "DLGGGGGGGGGGGGGGGGDDDDDDDDGGGGGGGGGGGDD",
    "DLGGGGGGGGGGGGGGGDDDDDDDDDDDGGGGGGGGGDD",
    "DLGGGGGGGGGGGGGGDDDDDDDDDDDDDDGGGGGGGDD",
    "DLGGGGGGGGGGGGGDDDDDDDDDDDDDDDDDGGGGGDD",
    "DLGGGGGGGGGGGGGDDDDDDDDDDDDDDDDDGGGGGDD",
    "DLGGGGGGGGBGGGGDDDDDDDDDDDDDDDDDGGGGGDD",
    "DLGGGGGGGBBBGGGDDDDDDDDDDDDDDDDDGGGGGDD",
    "DLGGGGGGGGBGGGGDDDDDDDDDDDDDDDDDGGGGGDD",
    "DLGGGGGGGGGGGGGDDDDDDDDDDDDDDDDDGGGGGDD",
    "DLGGGGGGGGGGGGGDDDDDDDDDDDDDDDDDGGGGGDD",
    "DLGGGGGGGGGGGGGGDDDDDDDDDDDDDDDGGGGGGDD",
    "DLGGGMGGGGGGGGGGGDDDDDDDDDDDDGGGGGGGGDD",
    "DLGGGMMGGGGGGGGGGGGDDDDDDDDDGGGGGGGGGDD",
    "DLGGGMMMGGGGGGGGGGGGGDDDDDDGGGGGGGGGGDD",
    "DLGGGGMMMGGGGGGGGGGGGGGDDDGGGGGGGGGGGDD",
    "DLGGGGMMMMGGGGGGGGGGGGGGGGGGGGGGGGGGGDD",
    "DLGGGGGMMMGGGGGGGGGGGGGGGGGGGGGGGGMGGDD",
    "DLGGGGGGMGGGGGGGGGGGGGGGGGGGGGGGGGMMGDD",
    "DLGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGMMMGDD",
    "DLGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD"
];

// Farvafnaður fyrir stein
const STONE_COLORS = {
    '.': null,      // Gegnsær
    'G': '#666666', // Grár (aðal litur)
    'D': '#444444', // Dökkgrár (skuggar og botn)
    'L': '#888888', // Ljósgrár (hápunktar)
    'M': '#4a6741', // Moss (grænt)
    'B': '#594a42'  // Brúnt (mold/óhreinindi)
};

// Breytum pixel art í nothæft format
function parseStoneSprite() {
    const pixels = [];
    for (let y = 0; y < STONE_SPRITE.length; y++) {
        pixels[y] = [];
        for (let x = 0; x < STONE_SPRITE[y].length; x++) {
            const colorCode = STONE_SPRITE[y][x];
            pixels[y][x] = STONE_COLORS[colorCode] || null;
        }
    }
    return pixels;
}

// Búum til nokkrar mismunandi útgáfur með rotation/flip
function generateStoneVariations() {
    const base = parseStoneSprite();
    const variations = [base];
    
    // Flip horizontal
    const flippedH = [];
    for (let y = 0; y < base.length; y++) {
        flippedH[y] = [];
        for (let x = 0; x < base[y].length; x++) {
            flippedH[y][x] = base[y][base[y].length - 1 - x];
        }
    }
    variations.push(flippedH);
    
    // Flip vertical
    const flippedV = [];
    for (let y = 0; y < base.length; y++) {
        flippedV[y] = [];
        for (let x = 0; x < base[y].length; x++) {
            flippedV[y][x] = base[base.length - 1 - y][x];
        }
    }
    variations.push(flippedV);
    
    // Flip both
    const flippedBoth = [];
    for (let y = 0; y < base.length; y++) {
        flippedBoth[y] = [];
        for (let x = 0; x < base[y].length; x++) {
            flippedBoth[y][x] = base[base.length - 1 - y][base[y].length - 1 - x];
        }
    }
    variations.push(flippedBoth);
    
    return variations;
}

// Búum til steintiles án brúna (fyrir þegar steinar liggja saman)
const STONE_CENTER = [
    // Steinn með meira texture og variation
    "GLGGGGGGDDGGGGGGGGGLGGGGGGGGGGGGGGGGMGGG",
    "GGGLGGGGDDDGGGGGGLLLGGGGGGGGGGGLGGGGGGGG",
    "GGGGGGGGGDGGGGGGGGGLGGGGGGGGLGGGGGGGMGGG",
    "GGGGLGGGGGGGLLLGGGGLLGGGDGGGLLGGGGGMGGGG",
    "GGGGGGGGGGLLLLLLGGGGLLLLLDGGGGGGGGGGGGGG",
    "GGGGGGGGLLLLLLLLLGGLLLLLLGGGGGGGMMMGGGGG",
    "GGGGGGGGLLLLLLLLLLLLLLLLLLGGGGLGMMMGGGGG",
    "GGGGGGGGGLLLLLLLLLLLLLLLLGGGGGGGGMMMGGGG",
    "GGGGGLGGGGGGLLLLLLLLLLLLGGGGGGGGGGGGMGGG",
    "GGGGGGGGGGGGGGLLLLLLLLLGGGGGGGGGGGGGMGGG",
    "GGGGGMMMGGGGGGGGLLLLLLGGGGBGGGGGGGGMGGGG",
    "GGGGMMMMGGGGGGGGGGLLGGGGGGGBGGGGGGGGGGLG",
    "GGGMMMMMMGGGGGGLGGGGGGGGGGGGBBBGGGGGGGLG",
    "GGGMMMMMGGGGGLLLGGGGGGGGGGGGGGBGGGGGGGLG",
    "GGGGMMMMGGGGGLLLGGGGGGGGGGGGGGGGGGGGGGLG",
    "GGGGGGMGGGGGGGGGGGGGDDDGGGGGGGGGGGGGGDGG",
    "GGGGGGGGGGGGGGGLGGGDDDDDGGGGGGGGGGGGDDGG",
    "GGGGGGGLGGGGGGGGGGDDDDDDDDGGGGGGGGGDDDGG",
    "GGGGGGGGGGGGLGGGDDDDDDDDDDDGGGGGGGGDDDGG",
    "GGGGLGGGGGGGGGGGDDDDDDDDDDDDDDGGGGGGDDGG",
    "GGGGGGGGGGGGLGGDDDDDDDDDDDDDDDDDGGGGGDGG",
    "GGGGGGGGGGGGGGDDDDDDDDDDDDDDDDDDDGGGGDGG",
    "GGGGLGGGGGBGGGGDDDDDDDDDDDDDDDDDGGGGGGGG",
    "GGGGGGGGGBBBGGGDDDDDDDDDDDDDDDDDGGGGGLGG",
    "GGGGGGGLGGBGGGGDDDDDDDDDDDDDDDDDGGGGGGGG",
    "GGGGGGGGGGGGGGGDDDDDDDDDDDDDDDDDGGGGGGGG",
    "GGGGLGGGGGGGGGDDDDDDDDDDDDDDDDDGGGGGLGGG",
    "GGGGGGGGGGGGGGGGDDDDDDDDDDDDDDDGGGGGGGGG",
    "GGGMGGGGGGGGGLGGGDDDDDDDDDDDDGGGGGGGGGLG",
    "GGGMMGGGLGGGGGGGGGGDDDDDDDDDGGGGGGGGGGGG",
    "GGGMMMGGGGGGGGLGGGGGGDDDDDDGGGGGLGGGGGLG",
    "GGGGMMMGGGGGGGGGGGGGGGGDDDGGGGGGGGGGGGGG",
    "GGGGMMMMGGGGGLGGGGGGGGGGGGGGGGGLGGGGGGGG",
    "GGGGGMMMGGGGGGGGGLGGGGGGGGGGGGGGGGGMGGGG",
    "GGGGGGMGGGGGLGGGGGGGGGGGGGGGGGGGGGGGMMGG",
    "GGGLGGGGGGGGGGGGGGGGGGGGGGGLGGGGGGGMMMGG",
    "GGGGGGGGLGGGGGGGGGGGGLGGGGGGGGGGGGGGGGLG",
    "GGGGLGGGGGGGGGLGGGGGGGGGGGLGGGGGGGGGGGGG",
    "GGGGGGGGGGGLGGGGGGGGGGGLGGGGGGGGLGGGGGGG",
    "GLGGGGGGGGGGGGGGGGLGGGGGGGGGGGGGGGGGGGLG"
];

// Búum til edge sprites fyrir mismunandi áttir
function createEdgeSprites() {
    const edges = {};
    
    // Top edge (þegar gras er fyrir ofan)
    edges.top = Array(40).fill(null).map(() => Array(40).fill(null));
    for (let y = 0; y < 40; y++) {
        for (let x = 0; x < 40; x++) {
            if (y < 2) {
                edges.top[y][x] = STONE_COLORS['D']; // Dökkur kantur efst
            } else if (y < 3) {
                edges.top[y][x] = STONE_COLORS['L']; // Ljós lína
            } else {
                edges.top[y][x] = STONE_CENTER[y][x] ? STONE_COLORS[STONE_CENTER[y][x]] : null;
            }
        }
    }
    
    // Bottom edge
    edges.bottom = Array(40).fill(null).map(() => Array(40).fill(null));
    for (let y = 0; y < 40; y++) {
        for (let x = 0; x < 40; x++) {
            if (y >= 38) {
                edges.bottom[y][x] = STONE_COLORS['D']; // Dökkur kantur neðst
            } else {
                edges.bottom[y][x] = STONE_CENTER[y][x] ? STONE_COLORS[STONE_CENTER[y][x]] : null;
            }
        }
    }
    
    // Left edge
    edges.left = Array(40).fill(null).map(() => Array(40).fill(null));
    for (let y = 0; y < 40; y++) {
        for (let x = 0; x < 40; x++) {
            if (x < 2) {
                edges.left[y][x] = STONE_COLORS['D']; // Dökkur kantur vinstri
            } else if (x < 3) {
                edges.left[y][x] = STONE_COLORS['L']; // Ljós lína
            } else {
                edges.left[y][x] = STONE_CENTER[y][x] ? STONE_COLORS[STONE_CENTER[y][x]] : null;
            }
        }
    }
    
    // Right edge
    edges.right = Array(40).fill(null).map(() => Array(40).fill(null));
    for (let y = 0; y < 40; y++) {
        for (let x = 0; x < 40; x++) {
            if (x >= 38) {
                edges.right[y][x] = STONE_COLORS['D']; // Dökkur kantur hægri
            } else {
                edges.right[y][x] = STONE_CENTER[y][x] ? STONE_COLORS[STONE_CENTER[y][x]] : null;
            }
        }
    }
    
    return edges;
}

const stoneEdges = createEdgeSprites();

// Export fyrir game.js
const stoneVariations = generateStoneVariations();
const stoneCenterPixels = parseStoneSprite();