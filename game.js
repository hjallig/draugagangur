// Grunnstillingar
const CANVAS_WIDTH = 1200;
const CANVAS_HEIGHT = 800;
const TILE_SIZE = 40;

// Kortastærð í tiles
const MAP_WIDTH = 100;
const MAP_HEIGHT = 100;

// Sækjum canvas og context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Stillum stærð á canvas
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

// Game state
const game = {
    initialized: false,
    state: 'menu',  // 'menu', 'playing', 'gameover' eða 'victory'
    player: {
        x: 50 * TILE_SIZE,  // Byrjum nálægt miðju kortsins
        y: 50 * TILE_SIZE,
        vx: 0,  // Hraði x
        vy: 0,  // Hraði y
        speed: 150,  // pixlar á sekúndu
        baseSpeed: 150,  // Grunnhraði
        speedBoosts: [],  // Array af aktívum speed boosts með end times
        health: 3,  // Byrjum með 3 hjörtu
        maxHealth: 3,
        invulnerableUntil: 0,  // Tímabundið ósnertanlegur eftir árás
        lastDirection: 'right',  // Síðasta átt fyrir skot
        aimDirection: 'right',  // Átt fyrir miðun með örvatökkum
        score: 0  // Stig fyrir krónur
    },
    map: [],  // 2D fylki fyrir kortið
    powerups: [],  // Listi af power-ups
    ghosts: [],  // Listi af draugum
    bullets: [],  // Listi af skotum
    crowns: [],  // Listi af krónum
    statue: null,  // Stytta sem geymir boss
    boss: null,  // Boss þegar hann er vakinn
    bossBullets: [],  // Skot frá boss
    camera: {
        x: 0,
        y: 0
    },
    keys: {},  // Hvaða takkar eru niðri
    lastTime: 0,  // Fyrir deltaTime útreikninga
    sprites: {},  // Cache fyrir pre-rendered sprites
    ghostSpawnTimer: 0,  // Timer fyrir drauga spawn
    ghostSpawnDelay: 3000  // Millisekúndur á milli spawns
};

// Athuga hvort leikmaður geti náð til ákveðins staðar með flood fill
function canReachPosition(startX, startY, targetX, targetY, tempMap) {
    // Notum flood fill til að finna öll svæði sem hægt er að ná
    const visited = [];
    const queue = [{x: startX, y: startY}];
    
    for (let y = 0; y < MAP_HEIGHT; y++) {
        visited[y] = new Array(MAP_WIDTH).fill(false);
    }
    
    visited[startY][startX] = true;
    
    while (queue.length > 0) {
        const current = queue.shift();
        
        // Athugum hvort við erum komin á áfangastað
        if (current.x === targetX && current.y === targetY) {
            return true;
        }
        
        // Athugum alla nágranna
        const neighbors = [
            {x: current.x - 1, y: current.y},
            {x: current.x + 1, y: current.y},
            {x: current.x, y: current.y - 1},
            {x: current.x, y: current.y + 1}
        ];
        
        for (const neighbor of neighbors) {
            if (neighbor.x >= 0 && neighbor.x < MAP_WIDTH &&
                neighbor.y >= 0 && neighbor.y < MAP_HEIGHT &&
                !visited[neighbor.y][neighbor.x] &&
                tempMap[neighbor.y][neighbor.x] === 0) {
                
                visited[neighbor.y][neighbor.x] = true;
                queue.push(neighbor);
            }
        }
    }
    
    return false;
}

// Finnur stærð á aðgengilegu svæði frá ákveðnum stað
function getReachableAreaSize(startX, startY, map) {
    const visited = [];
    const queue = [{x: startX, y: startY}];
    let areaSize = 0;
    
    for (let y = 0; y < MAP_HEIGHT; y++) {
        visited[y] = new Array(MAP_WIDTH).fill(false);
    }
    
    visited[startY][startX] = true;
    
    while (queue.length > 0) {
        const current = queue.shift();
        areaSize++;
        
        const neighbors = [
            {x: current.x - 1, y: current.y},
            {x: current.x + 1, y: current.y},
            {x: current.x, y: current.y - 1},
            {x: current.x, y: current.y + 1}
        ];
        
        for (const neighbor of neighbors) {
            if (neighbor.x >= 0 && neighbor.x < MAP_WIDTH &&
                neighbor.y >= 0 && neighbor.y < MAP_HEIGHT &&
                !visited[neighbor.y][neighbor.x] &&
                map[neighbor.y][neighbor.x] === 0) {
                
                visited[neighbor.y][neighbor.x] = true;
                queue.push(neighbor);
            }
        }
    }
    
    return areaSize;
}

// Býr til kort með handahófskenndum steinum með klasamyndun
function generateMap() {
    // Búum til tómt kort
    for (let y = 0; y < MAP_HEIGHT; y++) {
        game.map[y] = [];
        for (let x = 0; x < MAP_WIDTH; x++) {
            game.map[y][x] = 0; // 0 = autt, 1-4 = mismunandi stein variations
        }
    }
    
    // Fjöldi steina sem við viljum (um 8% af kortinu - minna en áður til að tryggja opna leið)
    const stoneCount = Math.floor(MAP_WIDTH * MAP_HEIGHT * 0.08);
    let placedStones = 0;
    
    // Fáum byrjunarstaðsetningu leikmanns
    let playerTileX = Math.floor(game.player.x / TILE_SIZE);
    let playerTileY = Math.floor(game.player.y / TILE_SIZE);
    
    // Dreifum steinum með klasamyndun
    while (placedStones < stoneCount) {
        // Veljum handahófskenndan stað fyrir nýjan klasa
        let clusterX = Math.floor(Math.random() * MAP_WIDTH);
        let clusterY = Math.floor(Math.random() * MAP_HEIGHT);
        
        // Stærð klasans (3-8 steinar)
        let clusterSize = 3 + Math.floor(Math.random() * 6);
        
        // Búum til klasa
        for (let i = 0; i < clusterSize && placedStones < stoneCount; i++) {
            // Dreifum steinum nálægt miðju klasans
            let offsetX = Math.floor((Math.random() - 0.5) * 6);
            let offsetY = Math.floor((Math.random() - 0.5) * 6);
            
            let x = clusterX + offsetX;
            let y = clusterY + offsetY;
            
            // Athugum hvort staðurinn sé innan kortsins
            if (x >= 0 && x < MAP_WIDTH && y >= 0 && y < MAP_HEIGHT) {
                // Setjum stein ef reiturinn er auður
                if (game.map[y][x] === 0) {
                    // Gerum tímabundna breytingu - random stein variation (1-4)
                    game.map[y][x] = 1 + Math.floor(Math.random() * 4);
                    
                    // Athugum hvort leikmaður sé enn með nógu stórt svæði (að minnsta kosti 30% af kortinu)
                    const reachableArea = getReachableAreaSize(playerTileX, playerTileY, game.map);
                    const minArea = MAP_WIDTH * MAP_HEIGHT * 0.3;
                    
                    if (reachableArea >= minArea) {
                        // Höldum steininum
                        placedStones++;
                        
                        // 40% líkur á að bæta við steini við hliðina
                        if (Math.random() < 0.4) {
                            // Reynum að setja stein í nágranna reit
                            let neighbors = [
                                [x-1, y], [x+1, y], [x, y-1], [x, y+1]
                            ];
                            let neighbor = neighbors[Math.floor(Math.random() * neighbors.length)];
                            if (neighbor[0] >= 0 && neighbor[0] < MAP_WIDTH && 
                                neighbor[1] >= 0 && neighbor[1] < MAP_HEIGHT &&
                                game.map[neighbor[1]][neighbor[0]] === 0) {
                                
                                // Prófum líka þennan stein - sama variation og aðal steinninn
                                game.map[neighbor[1]][neighbor[0]] = game.map[y][x];
                                const newReachableArea = getReachableAreaSize(playerTileX, playerTileY, game.map);
                                
                                if (newReachableArea >= minArea) {
                                    placedStones++;
                                } else {
                                    // Tökum steininn aftur út
                                    game.map[neighbor[1]][neighbor[0]] = 0;
                                }
                            }
                        }
                    } else {
                        // Tökum steininn aftur út - hann lokar of miklu svæði
                        game.map[y][x] = 0;
                    }
                }
            }
        }
    }
    
    // Tryggum að byrjunarstaður leikmanns sé auður (3x3 svæði)
    for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
            let x = playerTileX + dx;
            let y = playerTileY + dy;
            if (x >= 0 && x < MAP_WIDTH && y >= 0 && y < MAP_HEIGHT) {
                game.map[y][x] = 0;
            }
        }
    }
    
    console.log(`Kort búið til með ${placedStones} steinum`);
    console.log(`Aðgengilegt svæði: ${getReachableAreaSize(playerTileX, playerTileY, game.map)} tiles`);
    
    // Setjum styttu á kort
    placeStatue();
    
    // Bætum við power-ups
    generatePowerups();
}

// Býr til power-ups á kortinu
function generatePowerups() {
    game.powerups = [];
    
    // Um 1 af hverjum 1000 tiles
    const powerupCount = Math.floor(MAP_WIDTH * MAP_HEIGHT / 1000);
    
    for (let i = 0; i < powerupCount; i++) {
        let placed = false;
        let attempts = 0;
        
        while (!placed && attempts < 50) {
            let x = Math.floor(Math.random() * MAP_WIDTH);
            let y = Math.floor(Math.random() * MAP_HEIGHT);
            
            // Athugum að það sé ekki steinn þar
            if (game.map[y][x] === 0) {
                // Athugum líka að það sé ekki of nálægt byrjunarstað
                let playerTileX = Math.floor(game.player.x / TILE_SIZE);
                let playerTileY = Math.floor(game.player.y / TILE_SIZE);
                let dist = Math.abs(x - playerTileX) + Math.abs(y - playerTileY);
                
                if (dist > 10) {  // Að minnsta kosti 10 tiles frá byrjunarstað
                    game.powerups.push({
                        x: x,
                        y: y,
                        type: 'speed',
                        collected: false
                    });
                    placed = true;
                }
            }
            attempts++;
        }
    }
    
    console.log(`Búin til ${game.powerups.length} power-ups`);
}

// Pre-render sprites í off-screen canvas
function prerenderSprites() {
    console.log('Pre-rendering sprites...');
    
    // Render player sprite
    if (typeof playerPixels !== 'undefined') {
        const playerCanvas = document.createElement('canvas');
        playerCanvas.width = 40;
        playerCanvas.height = 40;
        const pctx = playerCanvas.getContext('2d');
        pctx.imageSmoothingEnabled = false;
        
        for (let y = 0; y < playerPixels.length; y++) {
            for (let x = 0; x < playerPixels[y].length; x++) {
                const color = playerPixels[y][x];
                if (color) {
                    pctx.fillStyle = color;
                    pctx.fillRect(x, y, 1, 1);
                }
            }
        }
        game.sprites.player = playerCanvas;
    }
    
    // Render power-up sprite
    if (typeof speedPowerupPixels !== 'undefined') {
        const powerupCanvas = document.createElement('canvas');
        powerupCanvas.width = 40;
        powerupCanvas.height = 40;
        const pctx = powerupCanvas.getContext('2d');
        pctx.imageSmoothingEnabled = false;
        
        for (let y = 0; y < speedPowerupPixels.length; y++) {
            for (let x = 0; x < speedPowerupPixels[y].length; x++) {
                const color = speedPowerupPixels[y][x];
                if (color) {
                    pctx.fillStyle = color;
                    pctx.fillRect(x, y, 1, 1);
                }
            }
        }
        game.sprites.powerup = powerupCanvas;
    }
    
    // Render ghost sprite
    if (typeof ghostPixels !== 'undefined') {
        const ghostCanvas = document.createElement('canvas');
        ghostCanvas.width = 40;
        ghostCanvas.height = 40;
        const gctx = ghostCanvas.getContext('2d');
        gctx.imageSmoothingEnabled = false;
        
        for (let y = 0; y < ghostPixels.length; y++) {
            for (let x = 0; x < ghostPixels[y].length; x++) {
                const color = ghostPixels[y][x];
                if (color) {
                    gctx.fillStyle = color;
                    gctx.fillRect(x, y, 1, 1);
                }
            }
        }
        game.sprites.ghost = ghostCanvas;
    }
    
    // Render crown sprite
    if (typeof crownPixels !== 'undefined') {
        const crownCanvas = document.createElement('canvas');
        crownCanvas.width = 40;
        crownCanvas.height = 40;
        const cctx = crownCanvas.getContext('2d');
        cctx.imageSmoothingEnabled = false;
        
        for (let y = 0; y < crownPixels.length; y++) {
            for (let x = 0; x < crownPixels[y].length; x++) {
                const color = crownPixels[y][x];
                if (color) {
                    cctx.fillStyle = color;
                    cctx.fillRect(x, y, 1, 1);
                }
            }
        }
        game.sprites.crown = crownCanvas;
    }
    
    // Render statue sprite
    if (typeof statuePixels !== 'undefined') {
        const statueCanvas = document.createElement('canvas');
        statueCanvas.width = 40;
        statueCanvas.height = 40;
        const sctx = statueCanvas.getContext('2d');
        sctx.imageSmoothingEnabled = false;
        
        for (let y = 0; y < statuePixels.length; y++) {
            for (let x = 0; x < statuePixels[y].length; x++) {
                const color = statuePixels[y][x];
                if (color) {
                    sctx.fillStyle = color;
                    sctx.fillRect(x, y, 1, 1);
                }
            }
        }
        game.sprites.statue = statueCanvas;
    }
    
    // Render boss sprite (60x60)
    if (typeof bossPixels !== 'undefined') {
        const bossCanvas = document.createElement('canvas');
        bossCanvas.width = 60;
        bossCanvas.height = 60;
        const bctx = bossCanvas.getContext('2d');
        bctx.imageSmoothingEnabled = false;
        
        for (let y = 0; y < bossPixels.length; y++) {
            for (let x = 0; x < bossPixels[y].length; x++) {
                const color = bossPixels[y][x];
                if (color) {
                    bctx.fillStyle = color;
                    bctx.fillRect(x, y, 1, 1);
                }
            }
        }
        game.sprites.boss = bossCanvas;
    }
    
    // Pre-render stone tiles með mismunandi edges
    prerenderStoneTiles();
}

// Pre-render alla mögulegar stone configurations
function prerenderStoneTiles() {
    // 16 mögulegar kombinasjónir (4 bits fyrir top/right/bottom/left)
    for (let config = 0; config < 16; config++) {
        const canvas = document.createElement('canvas');
        canvas.width = 40;
        canvas.height = 40;
        const sctx = canvas.getContext('2d');
        sctx.imageSmoothingEnabled = false;
        
        const neighbors = {
            top: (config & 8) > 0,
            right: (config & 4) > 0,
            bottom: (config & 2) > 0,
            left: (config & 1) > 0
        };
        
        // Teiknum grunnstein
        if (typeof STONE_CENTER !== 'undefined' && typeof STONE_COLORS !== 'undefined') {
            const seed = config * 37; // Mismunandi seed fyrir hverja config
            
            for (let y = 0; y < 40; y++) {
                for (let x = 0; x < 40; x++) {
                    const colorCode = STONE_CENTER[y][x];
                    if (colorCode && STONE_COLORS[colorCode]) {
                        let color = STONE_COLORS[colorCode];
                        
                        // Random variation
                        if (colorCode === 'G' && ((x + y + seed) % 13) < 2) {
                            color = STONE_COLORS['L'];
                        } else if (colorCode === 'G' && ((x * 2 + y + seed) % 17) < 2) {
                            color = STONE_COLORS['D'];
                        }
                        
                        sctx.fillStyle = color;
                        sctx.fillRect(x, y, 1, 1);
                    }
                }
            }
            
            // Teiknum edges
            if (!neighbors.top && typeof stoneEdges !== 'undefined' && stoneEdges.top) {
                for (let y = 0; y < 3; y++) {
                    for (let x = 0; x < 40; x++) {
                        const color = stoneEdges.top[y][x];
                        if (color) {
                            sctx.fillStyle = color;
                            sctx.fillRect(x, y, 1, 1);
                        }
                    }
                }
            }
            
            if (!neighbors.right && stoneEdges && stoneEdges.right) {
                for (let y = 0; y < 40; y++) {
                    for (let x = 37; x < 40; x++) {
                        const color = stoneEdges.right[y][x];
                        if (color) {
                            sctx.fillStyle = color;
                            sctx.fillRect(x, y, 1, 1);
                        }
                    }
                }
            }
            
            if (!neighbors.bottom && stoneEdges && stoneEdges.bottom) {
                for (let y = 37; y < 40; y++) {
                    for (let x = 0; x < 40; x++) {
                        const color = stoneEdges.bottom[y][x];
                        if (color) {
                            sctx.fillStyle = color;
                            sctx.fillRect(x, y, 1, 1);
                        }
                    }
                }
            }
            
            if (!neighbors.left && stoneEdges && stoneEdges.left) {
                for (let y = 0; y < 40; y++) {
                    for (let x = 0; x < 3; x++) {
                        const color = stoneEdges.left[y][x];
                        if (color) {
                            sctx.fillStyle = color;
                            sctx.fillRect(x, y, 1, 1);
                        }
                    }
                }
            }
        }
        
        game.sprites[`stone_${config}`] = canvas;
    }
}

// Grunnuppsetning
function init() {
    console.log('Leikur byrjaður!');
    console.log(`Canvas stærð: ${CANVAS_WIDTH}x${CANVAS_HEIGHT}`);
    console.log(`Kort stærð: ${MAP_WIDTH}x${MAP_HEIGHT} tiles`);
    
    // Slökkvum á image smoothing til að fá hreinni pixla
    ctx.imageSmoothingEnabled = false;
    ctx.mozImageSmoothingEnabled = false;
    ctx.webkitImageSmoothingEnabled = false;
    ctx.msImageSmoothingEnabled = false;
    
    // Pre-render alla sprites
    prerenderSprites();
    
    // Búum til kortið
    generateMap();
    
    // Stillum kameruna þannig að leikmaður sé í miðju
    updateCamera();
    
    game.initialized = true;
    
    // Byrjum game loop
    requestAnimationFrame(gameLoop);
}

// Uppfærum kamerustöðu
function updateCamera() {
    // Kameran er alltaf miðjuð á leikmann
    game.camera.x = game.player.x - CANVAS_WIDTH / 2;
    game.camera.y = game.player.y - CANVAS_HEIGHT / 2;
    
    // Tryggum að kameran fari ekki út fyrir kortið
    game.camera.x = Math.max(0, Math.min(game.camera.x, MAP_WIDTH * TILE_SIZE - CANVAS_WIDTH));
    game.camera.y = Math.max(0, Math.min(game.camera.y, MAP_HEIGHT * TILE_SIZE - CANVAS_HEIGHT));
}

// Athuga hvað er í kringum stein
function getStoneNeighbors(tileX, tileY) {
    const neighbors = {
        top: tileY > 0 && game.map[tileY - 1][tileX] > 0,
        bottom: tileY < MAP_HEIGHT - 1 && game.map[tileY + 1][tileX] > 0,
        left: tileX > 0 && game.map[tileY][tileX - 1] > 0,
        right: tileX < MAP_WIDTH - 1 && game.map[tileY][tileX + 1] > 0
    };
    return neighbors;
}

// Teikna stein með auto-tiling
function drawStone(screenX, screenY, tileX, tileY) {
    // Athugum hvað er í kringum steininn
    const neighbors = getStoneNeighbors(tileX, tileY);
    
    // Búum til config úr neighbors
    const config = (neighbors.top ? 8 : 0) | 
                   (neighbors.right ? 4 : 0) | 
                   (neighbors.bottom ? 2 : 0) | 
                   (neighbors.left ? 1 : 0);
    
    // Notum pre-rendered sprite ef til
    if (game.sprites[`stone_${config}`]) {
        ctx.drawImage(game.sprites[`stone_${config}`], screenX, screenY);
        return;
    }
    
    // Fallback ef sprites eru ekki til
    if (typeof stoneEdges !== 'undefined' && typeof STONE_COLORS !== 'undefined') {
        // Byrjum með miðju steininn (án brúna)
        if (typeof STONE_CENTER !== 'undefined') {
            // Notum staðsetninguna til að búa til variation
            const seed = (tileX * 73 + tileY * 149) % 100;
            
            for (let y = 0; y < 40; y++) {
                for (let x = 0; x < 40; x++) {
                    const colorCode = STONE_CENTER[y][x];
                    if (colorCode && STONE_COLORS[colorCode]) {
                        let color = STONE_COLORS[colorCode];
                        
                        // Bætum við smá random áferð
                        if (colorCode === 'G' && ((x + y + seed) % 13) < 2) {
                            // Stundum ljósari
                            color = STONE_COLORS['L'];
                        } else if (colorCode === 'G' && ((x * 2 + y + seed) % 17) < 2) {
                            // Stundum dekkri
                            color = STONE_COLORS['D'];
                        }
                        
                        ctx.fillStyle = color;
                        ctx.fillRect(screenX + x, screenY + y, 1, 1);
                    }
                }
            }
        }
        
        // Teiknum brúnir þar sem við mætum grasi
        if (!neighbors.top && stoneEdges.top) {
            // Top edge
            for (let y = 0; y < 3; y++) {
                for (let x = 0; x < 40; x++) {
                    const color = stoneEdges.top[y][x];
                    if (color) {
                        ctx.fillStyle = color;
                        ctx.fillRect(screenX + x, screenY + y, 1, 1);
                    }
                }
            }
        }
        
        if (!neighbors.bottom && stoneEdges.bottom) {
            // Bottom edge
            for (let y = 37; y < 40; y++) {
                for (let x = 0; x < 40; x++) {
                    const color = stoneEdges.bottom[y][x];
                    if (color) {
                        ctx.fillStyle = color;
                        ctx.fillRect(screenX + x, screenY + y, 1, 1);
                    }
                }
            }
        }
        
        if (!neighbors.left && stoneEdges.left) {
            // Left edge
            for (let y = 0; y < 40; y++) {
                for (let x = 0; x < 3; x++) {
                    const color = stoneEdges.left[y][x];
                    if (color) {
                        ctx.fillStyle = color;
                        ctx.fillRect(screenX + x, screenY + y, 1, 1);
                    }
                }
            }
        }
        
        if (!neighbors.right && stoneEdges.right) {
            // Right edge
            for (let y = 0; y < 40; y++) {
                for (let x = 37; x < 40; x++) {
                    const color = stoneEdges.right[y][x];
                    if (color) {
                        ctx.fillStyle = color;
                        ctx.fillRect(screenX + x, screenY + y, 1, 1);
                    }
                }
            }
        }
    } else {
        // Fallback - gamla teikniaðferðin
        ctx.fillStyle = '#666';
        ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
        
        // Ljósari brún efst og vinstra megin
        ctx.strokeStyle = '#888';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(screenX, screenY + TILE_SIZE);
        ctx.lineTo(screenX, screenY);
        ctx.lineTo(screenX + TILE_SIZE, screenY);
        ctx.stroke();
        
        // Dekkri brún neðst og hægra megin
        ctx.strokeStyle = '#444';
        ctx.beginPath();
        ctx.moveTo(screenX + TILE_SIZE, screenY);
        ctx.lineTo(screenX + TILE_SIZE, screenY + TILE_SIZE);
        ctx.lineTo(screenX, screenY + TILE_SIZE);
        ctx.stroke();
    }
}

// Teikna leikmann
function drawPlayer() {
    // Reiknum skjáhnit fyrir leikmann og round-um
    let screenX = Math.floor(game.player.x - game.camera.x);
    let screenY = Math.floor(game.player.y - game.camera.y);
    
    // Blikkandi effect ef ósnertanlegur
    const now = Date.now();
    if (now < game.player.invulnerableUntil) {
        // Blikkum á/af
        if (Math.floor(now / 100) % 2 === 0) {
            return; // Ekki teikna
        }
    }
    
    // Notum pre-rendered sprite ef til
    if (game.sprites.player) {
        ctx.drawImage(game.sprites.player, screenX, screenY);
    } else {
        // Fallback ef sprite er ekki til
        ctx.fillStyle = '#4a90e2';
        ctx.fillRect(screenX + 2, screenY + 2, TILE_SIZE - 4, TILE_SIZE - 4);
    }
}

// Game loop
function gameLoop(timestamp) {
    // Reiknum delta time
    if (!game.lastTime) game.lastTime = timestamp;
    const deltaTime = (timestamp - game.lastTime) / 1000; // breytum í sekúndur
    game.lastTime = timestamp;
    
    // Ef í valmynd, sýnum hana
    if (game.state === 'menu') {
        drawMenu();
        requestAnimationFrame(gameLoop);
        return;
    }
    
    // Ef leikur er búinn, sýnum viðeigandi skjá
    if (game.state === 'gameover') {
        drawGameOver();
        return; // Ekki halda áfram með game loop
    }
    
    if (game.state === 'victory') {
        drawVictory();
        return; // Ekki halda áfram með game loop
    }
    
    // Uppfærum leikmann
    updatePlayer(deltaTime);
    
    // Uppfærum drauga
    updateGhosts(deltaTime);
    
    // Uppfærum skot
    updateBullets(deltaTime);
    
    // Uppfærum krónur
    updateCrowns();
    
    // Uppfærum boss
    updateBoss(deltaTime);
    
    // Uppfærum boss skot
    updateBossBullets(deltaTime);
    
    // Spawnum nýjum draugum
    spawnGhosts();
    
    // Hreinsum skjáinn með gras-grænum bakgrunni
    ctx.fillStyle = '#2d5016';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Reiknum hvaða tiles eru sýnilegir
    let startTileX = Math.floor(game.camera.x / TILE_SIZE);
    let startTileY = Math.floor(game.camera.y / TILE_SIZE);
    let endTileX = Math.ceil((game.camera.x + CANVAS_WIDTH) / TILE_SIZE);
    let endTileY = Math.ceil((game.camera.y + CANVAS_HEIGHT) / TILE_SIZE);
    
    // Teiknum aðeins sýnilega hluta kortsins
    for (let y = startTileY; y < endTileY && y < MAP_HEIGHT; y++) {
        for (let x = startTileX; x < endTileX && x < MAP_WIDTH; x++) {
            if (y >= 0 && x >= 0 && game.map[y] && game.map[y][x] > 0) {
                // Reiknum skjáhnit og round-um til að forðast blikk
                let screenX = Math.floor(x * TILE_SIZE - game.camera.x);
                let screenY = Math.floor(y * TILE_SIZE - game.camera.y);
                drawStone(screenX, screenY, x, y);
            }
        }
    }
    
    // Teiknum power-ups
    drawPowerups();
    
    // Teiknum krónur
    drawCrowns();
    
    // Teiknum styttu
    drawStatue();
    
    // Teiknum drauga
    drawGhosts();
    
    // Teiknum boss
    drawBoss();
    
    // Teiknum leikmann
    drawPlayer();
    
    // Teiknum skot
    drawBullets();
    
    // Teiknum boss skot
    drawBossBullets();
    
    // Teiknum hjörtu
    drawHearts();
    
    // Teiknum stig
    drawScore();
    
    // Sýnum staðsetningarupplýsingar
    let playerTileX = Math.floor(game.player.x / TILE_SIZE);
    let playerTileY = Math.floor(game.player.y / TILE_SIZE);
    let speedText = '';
    if (game.player.speedBoosts.length > 0) {
        const timeLeft = Math.ceil((Math.max(...game.player.speedBoosts) - Date.now()) / 1000);
        speedText = ` - SPEED BOOST x${game.player.speedBoosts.length}! (${timeLeft}s)`;
    }
    document.getElementById('info').innerHTML = `
        <p>WASD: Hreyfa þig | Örvatakkar: Skjóta</p>
        <p>Stig: ${game.player.score} | Staðsetning: ${playerTileX}, ${playerTileY}${speedText}</p>
    `;
    
    // Höldum áfram með game loop
    requestAnimationFrame(gameLoop);
}

// Teikna power-ups
function drawPowerups() {
    const currentTime = Date.now();
    
    game.powerups.forEach(powerup => {
        if (!powerup.collected) {
            // Reiknum skjáhnit
            let screenX = Math.floor(powerup.x * TILE_SIZE - game.camera.x);
            let screenY = Math.floor(powerup.y * TILE_SIZE - game.camera.y);
            
            // Athugum hvort power-up sé sýnilegur
            if (screenX >= -TILE_SIZE && screenX < CANVAS_WIDTH &&
                screenY >= -TILE_SIZE && screenY < CANVAS_HEIGHT) {
                
                // Animera smá upp og niður
                const bobOffset = Math.sin(currentTime * 0.003) * 3;
                screenY += bobOffset;
                
                // Teiknum power-up
                if (game.sprites.powerup) {
                    ctx.drawImage(game.sprites.powerup, screenX, screenY);
                    
                    // Teiknum ljós í kringum power-up
                    if ((currentTime / 200) % 2 < 1) {
                        ctx.strokeStyle = 'rgba(74, 144, 226, 0.5)';
                        ctx.lineWidth = 2;
                        ctx.beginPath();
                        ctx.arc(screenX + 20, screenY + 20, 25, 0, Math.PI * 2);
                        ctx.stroke();
                    }
                } else {
                    // Fallback
                    ctx.fillStyle = '#4a90e2';
                    ctx.fillRect(screenX + 10, screenY + 10, 20, 20);
                }
            }
        }
    });
}

// Athuga hvort rétthyrningur rekst á stein
function checkCollisionWithMap(x, y, width, height) {
    // Finnum hvaða tiles við gætum verið að rekast á
    let leftTile = Math.floor(x / TILE_SIZE);
    let rightTile = Math.floor((x + width - 1) / TILE_SIZE);
    let topTile = Math.floor(y / TILE_SIZE);
    let bottomTile = Math.floor((y + height - 1) / TILE_SIZE);
    
    // Athugum alla tiles sem við snertum
    for (let ty = topTile; ty <= bottomTile; ty++) {
        for (let tx = leftTile; tx <= rightTile; tx++) {
            if (tx >= 0 && tx < MAP_WIDTH && ty >= 0 && ty < MAP_HEIGHT) {
                if (game.map[ty][tx] > 0) {
                    return true; // Við rekumst á stein (allar variations 1-4)
                }
            }
        }
    }
    return false;
}

// Uppfærum hreyfingu leikmanns
function updatePlayer(deltaTime) {
    // Hætta ef leikur er búinn
    if (game.state === 'gameover') return;
    
    // Fjarlægjum útrunnin speed boosts
    const now = Date.now();
    game.player.speedBoosts = game.player.speedBoosts.filter(endTime => endTime > now);
    
    // Reiknum hraða með stacking boosts
    game.player.speed = game.player.baseSpeed * (1 + game.player.speedBoosts.length);
    
    // Núllstillum hraða
    game.player.vx = 0;
    game.player.vy = 0;
    
    // Athugum hvaða takkar eru niðri
    if (game.keys['w'] || game.keys['W']) {
        game.player.vy = -1;
        game.player.lastDirection = 'up';
    }
    if (game.keys['s'] || game.keys['S']) {
        game.player.vy = 1;
        game.player.lastDirection = 'down';
    }
    if (game.keys['a'] || game.keys['A']) {
        game.player.vx = -1;
        game.player.lastDirection = 'left';
    }
    if (game.keys['d'] || game.keys['D']) {
        game.player.vx = 1;
        game.player.lastDirection = 'right';
    }
    
    // Normalize diagonal hreyfingu
    if (game.player.vx !== 0 && game.player.vy !== 0) {
        game.player.vx *= 0.707; // 1/sqrt(2)
        game.player.vy *= 0.707;
    }
    
    // Reiknum nýja staðsetningu
    let newX = game.player.x + game.player.vx * game.player.speed * deltaTime;
    let newY = game.player.y + game.player.vy * game.player.speed * deltaTime;
    
    // Hitbox byggt á bláa búningnum í pixel art
    // Blái hlutinn byrjar á pixel 18 og endar á pixel 29 (12 pixlar hátt)
    // En við stækkum aðeins til að ná fótum og haka
    const hitboxOffsetX = 12;  // Byrjar á pixel 12 frá vinstri (óbreytt)
    const hitboxWidth = 22;    // 22 pixlar breitt (var 16, +6 til hægri fyrir hökuna)
    const hitboxOffsetY = 18;  // Byrjar á pixel 18 frá toppi  
    const hitboxHeight = 18;   // 18 pixlar hátt (var 12, +6 til að ná fótum)
    
    // Prófum X hreyfingu fyrst
    if (!checkCollisionWithMap(newX + hitboxOffsetX, game.player.y + hitboxOffsetY, 
                               hitboxWidth, hitboxHeight)) {
        game.player.x = newX;
    } else {
        // Ef við rekumst á, reynum að "renna" meðfram vegg
        if (game.player.vx !== 0) {
            // Prófum að hreyfa okkur aðeins upp eða niður
            let slideY = game.player.y;
            if (!checkCollisionWithMap(newX + hitboxOffsetX, slideY - 2 + hitboxOffsetY, 
                                       hitboxWidth, hitboxHeight)) {
                game.player.x = newX;
                game.player.y = slideY - 2;
            } else if (!checkCollisionWithMap(newX + hitboxOffsetX, slideY + 2 + hitboxOffsetY, 
                                              hitboxWidth, hitboxHeight)) {
                game.player.x = newX;
                game.player.y = slideY + 2;
            }
        }
    }
    
    // Prófum Y hreyfingu
    if (!checkCollisionWithMap(game.player.x + hitboxOffsetX, newY + hitboxOffsetY, 
                               hitboxWidth, hitboxHeight)) {
        game.player.y = newY;
    } else {
        // Ef við rekumst á, reynum að "renna" meðfram vegg
        if (game.player.vy !== 0) {
            // Prófum að hreyfa okkur aðeins til hliðar
            let slideX = game.player.x;
            if (!checkCollisionWithMap(slideX - 2 + hitboxOffsetX, newY + hitboxOffsetY, 
                                       hitboxWidth, hitboxHeight)) {
                game.player.x = slideX - 2;
                game.player.y = newY;
            } else if (!checkCollisionWithMap(slideX + 2 + hitboxOffsetX, newY + hitboxOffsetY, 
                                              hitboxWidth, hitboxHeight)) {
                game.player.x = slideX + 2;
                game.player.y = newY;
            }
        }
    }
    
    // Höldum leikmanni innan kortsins
    game.player.x = Math.max(0, Math.min(game.player.x, MAP_WIDTH * TILE_SIZE - TILE_SIZE));
    game.player.y = Math.max(0, Math.min(game.player.y, MAP_HEIGHT * TILE_SIZE - TILE_SIZE));
    
    // Athugum hvort við tökum power-up
    checkPowerupCollection();
    
    // Uppfærum kameruna
    updateCamera();
}

// Athuga hvort leikmaður taki power-up
function checkPowerupCollection() {
    // Notum miðju leikmanns fyrir betri collision detection
    const playerCenterX = game.player.x + TILE_SIZE / 2;
    const playerCenterY = game.player.y + TILE_SIZE / 2;
    
    game.powerups.forEach(powerup => {
        if (!powerup.collected) {
            // Athugum hvort miðja leikmanns sé nógu nálægt miðju power-up
            const powerupCenterX = powerup.x * TILE_SIZE + TILE_SIZE / 2;
            const powerupCenterY = powerup.y * TILE_SIZE + TILE_SIZE / 2;
            
            const distance = Math.sqrt(
                Math.pow(playerCenterX - powerupCenterX, 2) + 
                Math.pow(playerCenterY - powerupCenterY, 2)
            );
            
            // Ef við erum innan 25 pixla frá miðju (meira en hálfur tile radius)
            if (distance < 25) {
                powerup.collected = true;
                
                // Bætum við nýju speed boost með eigin end time
                game.player.speedBoosts.push(Date.now() + 10000); // 10 sekúndur
                
                console.log(`Speed boost activated! Stack: ${game.player.speedBoosts.length}`);
            }
        }
    });
}

// Spawn draugar fyrir utan sýnilegt kort
function spawnGhosts() {
    // Hætta ef leikur er búinn
    if (game.state === 'gameover') return;
    
    const now = Date.now();
    
    if (now - game.ghostSpawnTimer > game.ghostSpawnDelay) {
        game.ghostSpawnTimer = now;
        
        // Veljum random hlið
        const side = Math.floor(Math.random() * 4);
        let x, y;
        
        switch(side) {
            case 0: // Top
                x = game.camera.x + Math.random() * CANVAS_WIDTH;
                y = game.camera.y - TILE_SIZE;
                break;
            case 1: // Right
                x = game.camera.x + CANVAS_WIDTH + TILE_SIZE;
                y = game.camera.y + Math.random() * CANVAS_HEIGHT;
                break;
            case 2: // Bottom
                x = game.camera.x + Math.random() * CANVAS_WIDTH;
                y = game.camera.y + CANVAS_HEIGHT + TILE_SIZE;
                break;
            case 3: // Left
                x = game.camera.x - TILE_SIZE;
                y = game.camera.y + Math.random() * CANVAS_HEIGHT;
                break;
        }
        
        game.ghosts.push({
            x: x,
            y: y,
            speed: game.player.baseSpeed * 0.75  // 75% af leikmanns grunnhraða
        });
    }
}

// Uppfæra drauga
function updateGhosts(deltaTime) {
    const now = Date.now();
    const GHOST_SEPARATION_DISTANCE = 60; // Lágmarks fjarlægð milli drauga
    const SEPARATION_FORCE = 0.5; // Hversu mikið draugar hrinda hver öðrum frá
    
    for (let i = game.ghosts.length - 1; i >= 0; i--) {
        const ghost = game.ghosts[i];
        
        // Byrjum með stefnu að leikmanni
        const dx = game.player.x - ghost.x;
        const dy = game.player.y - ghost.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        let moveX = 0;
        let moveY = 0;
        
        if (distance > 0) {
            // Stefna að leikmanni
            moveX = (dx / distance);
            moveY = (dy / distance);
        }
        
        // Bætum við fráhrindingarkrafti frá öðrum draugum
        for (let j = 0; j < game.ghosts.length; j++) {
            if (i !== j) {
                const other = game.ghosts[j];
                const separationDx = ghost.x - other.x;
                const separationDy = ghost.y - other.y;
                const separationDist = Math.sqrt(separationDx * separationDx + separationDy * separationDy);
                
                if (separationDist < GHOST_SEPARATION_DISTANCE && separationDist > 0) {
                    // Hrinda frá öðrum draug
                    const pushForce = (GHOST_SEPARATION_DISTANCE - separationDist) / GHOST_SEPARATION_DISTANCE;
                    moveX += (separationDx / separationDist) * SEPARATION_FORCE * pushForce;
                    moveY += (separationDy / separationDist) * SEPARATION_FORCE * pushForce;
                }
            }
        }
        
        // Normalize heildarhreyfingu
        const totalMove = Math.sqrt(moveX * moveX + moveY * moveY);
        if (totalMove > 0) {
            ghost.x += (moveX / totalMove) * ghost.speed * deltaTime;
            ghost.y += (moveY / totalMove) * ghost.speed * deltaTime;
        }
        
        // Athuga collision með leikmanni
        if (distance < 30 && now > game.player.invulnerableUntil) {
            // Leikmaður missir hjarta
            game.player.health--;
            game.player.invulnerableUntil = now + 2000; // 2 sek ósnertanleiki
            
            // Fjarlægja drauginn
            game.ghosts.splice(i, 1);
            
            console.log(`Player hit! Health: ${game.player.health}`);
            
            // Game over!
            if (game.player.health <= 0) {
                game.state = 'gameover';
                console.log("GAME OVER!");
            }
        }
    }
}

// Teikna drauga
function drawGhosts() {
    game.ghosts.forEach(ghost => {
        const screenX = Math.floor(ghost.x - game.camera.x);
        const screenY = Math.floor(ghost.y - game.camera.y);
        
        // Athuga hvort draugur sé sýnilegur
        if (screenX >= -TILE_SIZE && screenX < CANVAS_WIDTH &&
            screenY >= -TILE_SIZE && screenY < CANVAS_HEIGHT) {
            
            // Float animation
            const floatOffset = Math.sin(Date.now() * 0.002) * 3;
            
            if (game.sprites.ghost) {
                ctx.drawImage(game.sprites.ghost, screenX, screenY + floatOffset);
            } else {
                // Fallback
                ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
                ctx.fillRect(screenX + 5, screenY + 5 + floatOffset, 30, 30);
            }
        }
    });
}

// Teikna hjörtu
function drawHearts() {
    const heartSize = 20;
    const heartSpacing = 25;
    const startX = 10;
    const startY = 50;
    
    for (let i = 0; i < game.player.maxHealth; i++) {
        const x = startX + i * heartSpacing;
        const y = startY;
        
        if (i < game.player.health) {
            // Fullt hjarta
            ctx.fillStyle = '#e74c3c';
            // Einföld hjarta teikning
            ctx.beginPath();
            ctx.moveTo(x + heartSize/2, y + heartSize/4);
            ctx.bezierCurveTo(x + heartSize/2, y, x, y, x, y + heartSize/4);
            ctx.bezierCurveTo(x, y + heartSize/2, x + heartSize/2, y + heartSize*0.8, x + heartSize/2, y + heartSize);
            ctx.bezierCurveTo(x + heartSize/2, y + heartSize*0.8, x + heartSize, y + heartSize/2, x + heartSize, y + heartSize/4);
            ctx.bezierCurveTo(x + heartSize, y, x + heartSize/2, y, x + heartSize/2, y + heartSize/4);
            ctx.fill();
        } else {
            // Tómt hjarta
            ctx.strokeStyle = '#e74c3c';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x + heartSize/2, y + heartSize/4);
            ctx.bezierCurveTo(x + heartSize/2, y, x, y, x, y + heartSize/4);
            ctx.bezierCurveTo(x, y + heartSize/2, x + heartSize/2, y + heartSize*0.8, x + heartSize/2, y + heartSize);
            ctx.bezierCurveTo(x + heartSize/2, y + heartSize*0.8, x + heartSize, y + heartSize/2, x + heartSize, y + heartSize/4);
            ctx.bezierCurveTo(x + heartSize, y, x + heartSize/2, y, x + heartSize/2, y + heartSize/4);
            ctx.stroke();
        }
    }
}

// Teikna stig á skjáinn
function drawScore() {
    // Svört útlína fyrir læsileika
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 4;
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.strokeText(`Stig: ${game.player.score}`, 10, 10);
    
    // Gull texti
    ctx.fillStyle = '#ffd700';
    ctx.fillText(`Stig: ${game.player.score}`, 10, 10);
}

// Skjóta skot
function shoot() {
    // Reiknum stefnu skotsins út frá miðunarátt (örvatökkunum)
    let dx = 0, dy = 0;
    switch(game.player.aimDirection) {
        case 'up': dy = -1; break;
        case 'down': dy = 1; break;
        case 'left': dx = -1; break;
        case 'right': dx = 1; break;
    }
    
    // Búum til nýtt skot
    const bullet = {
        x: game.player.x + TILE_SIZE / 2,
        y: game.player.y + TILE_SIZE / 2,
        dx: dx,
        dy: dy,
        speed: 400,  // Pixlar á sekúndu
        size: 6
    };
    
    game.bullets.push(bullet);
}

// Uppfæra skot
function updateBullets(deltaTime) {
    for (let i = game.bullets.length - 1; i >= 0; i--) {
        const bullet = game.bullets[i];
        
        // Hreyfa skot
        bullet.x += bullet.dx * bullet.speed * deltaTime;
        bullet.y += bullet.dy * bullet.speed * deltaTime;
        
        // Fjarlægja ef fyrir utan kort
        if (bullet.x < 0 || bullet.x > MAP_WIDTH * TILE_SIZE ||
            bullet.y < 0 || bullet.y > MAP_HEIGHT * TILE_SIZE) {
            game.bullets.splice(i, 1);
            continue;
        }
        
        // Athuga collision með steinum
        const tileX = Math.floor(bullet.x / TILE_SIZE);
        const tileY = Math.floor(bullet.y / TILE_SIZE);
        if (game.map[tileY] && game.map[tileY][tileX] > 0) {
            game.bullets.splice(i, 1);
            continue;
        }
        
        // Athuga collision með styttu
        if (game.statue && !game.statue.awakened) {
            const statueX = game.statue.x * TILE_SIZE;
            const statueY = game.statue.y * TILE_SIZE;
            const dx = bullet.x - statueX - TILE_SIZE/2;
            const dy = bullet.y - statueY - TILE_SIZE/2;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 25) {
                // Vakna boss!
                awakenBoss();
                game.bullets.splice(i, 1);
                continue;
            }
        }
        
        // Athuga collision með boss
        if (game.boss && game.boss.health > 0) {
            const dx = bullet.x - game.boss.x - 30;
            const dy = bullet.y - game.boss.y - 30;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 35) {
                // Boss fær skot
                game.boss.health--;
                game.boss.stunUntil = Date.now() + 250;  // 0.25 sek stun
                
                game.bullets.splice(i, 1);
                
                // Athuga hvort boss sé dauður
                if (game.boss.health <= 0) {
                    game.state = 'victory';
                    game.player.score += 100;  // Bónus fyrir að drepa boss
                    console.log("VICTORY!");
                }
                continue;
            }
        }
        
        // Athuga collision með draugum
        for (let j = game.ghosts.length - 1; j >= 0; j--) {
            const ghost = game.ghosts[j];
            const dx = bullet.x - ghost.x - TILE_SIZE/2;
            const dy = bullet.y - ghost.y - TILE_SIZE/2;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 20) {
                // Draugur deyr, skilur eftir krónu
                game.crowns.push({
                    x: ghost.x,
                    y: ghost.y,
                    value: 10
                });
                
                // Fjarlægja draug og skot
                game.ghosts.splice(j, 1);
                game.bullets.splice(i, 1);
                break;
            }
        }
    }
}

// Uppfæra krónur
function updateCrowns() {
    for (let i = game.crowns.length - 1; i >= 0; i--) {
        const crown = game.crowns[i];
        const dx = game.player.x - crown.x;
        const dy = game.player.y - crown.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Athuga hvort leikmaður tekur krónu
        if (distance < 25) {
            game.player.score += crown.value;
            game.crowns.splice(i, 1);
            console.log(`Score: ${game.player.score}`);
        }
    }
}

// Teikna skot
function drawBullets() {
    ctx.fillStyle = '#ffff00';  // Gul skot
    game.bullets.forEach(bullet => {
        const screenX = bullet.x - game.camera.x;
        const screenY = bullet.y - game.camera.y;
        
        // Teikna sem lítinn hring
        ctx.beginPath();
        ctx.arc(screenX, screenY, bullet.size / 2, 0, Math.PI * 2);
        ctx.fill();
    });
}

// Teikna krónur
function drawCrowns() {
    game.crowns.forEach(crown => {
        const screenX = Math.floor(crown.x - game.camera.x);
        const screenY = Math.floor(crown.y - game.camera.y);
        
        // Athuga hvort króna sé sýnileg
        if (screenX >= -TILE_SIZE && screenX < CANVAS_WIDTH &&
            screenY >= -TILE_SIZE && screenY < CANVAS_HEIGHT) {
            
            // Float animation
            const floatOffset = Math.sin(Date.now() * 0.002) * 3;
            
            // Teikna krónu sem gula með pre-rendered sprite ef til
            if (game.sprites.crown) {
                ctx.drawImage(game.sprites.crown, screenX, screenY + floatOffset);
            } else {
                // Fallback - einföld króna
                ctx.fillStyle = '#ffd700';
                ctx.fillRect(screenX + 10, screenY + 15 + floatOffset, 20, 15);
                // Toppar
                ctx.beginPath();
                ctx.moveTo(screenX + 10, screenY + 15 + floatOffset);
                ctx.lineTo(screenX + 15, screenY + 10 + floatOffset);
                ctx.lineTo(screenX + 20, screenY + 15 + floatOffset);
                ctx.lineTo(screenX + 25, screenY + 10 + floatOffset);
                ctx.lineTo(screenX + 30, screenY + 15 + floatOffset);
                ctx.fill();
            }
        }
    });
}

// Setja styttu á kortið
function placeStatue() {
    let placed = false;
    let attempts = 0;
    
    while (!placed && attempts < 100) {
        let x = Math.floor(Math.random() * MAP_WIDTH);
        let y = Math.floor(Math.random() * MAP_HEIGHT);
        
        // Athugum að það sé ekki steinn þar
        if (game.map[y][x] === 0) {
            // Athugum líka að það sé ekki of nálægt byrjunarstað
            let playerTileX = Math.floor(game.player.x / TILE_SIZE);
            let playerTileY = Math.floor(game.player.y / TILE_SIZE);
            let dist = Math.abs(x - playerTileX) + Math.abs(y - playerTileY);
            
            if (dist > 20) {
                game.statue = {
                    x: x,
                    y: y,
                    health: 1,  // Þarf bara eitt skot til að vakna boss
                    awakened: false
                };
                placed = true;
                console.log(`Stytta sett á (${x}, ${y})`);
            }
        }
        attempts++;
    }
}

// Vakna boss
function awakenBoss() {
    if (game.statue && !game.statue.awakened) {
        game.statue.awakened = true;
        
        // Búum til boss
        game.boss = {
            x: game.statue.x * TILE_SIZE,
            y: game.statue.y * TILE_SIZE,
            health: 5,
            maxHealth: 5,
            speed: 180,  // Hraðari en leikmaður
            stunUntil: 0,
            lastShot: 0,
            shootDelay: 1500  // 1.5 sek milli skota
        };
        
        // Stöðvum drauga spawns þegar boss kemur
        game.ghostSpawnDelay = 999999999;
        
        console.log("BOSS AWAKENED!");
    }
}

// Uppfæra boss
function updateBoss(deltaTime) {
    if (!game.boss || game.boss.health <= 0) return;
    
    const now = Date.now();
    
    // Ef boss er stunned
    if (now < game.boss.stunUntil) return;
    
    // Reikna átt að leikmanni
    const dx = game.player.x - game.boss.x;
    const dy = game.player.y - game.boss.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance > 0) {
        // Hreyfa í átt að leikmanni
        game.boss.x += (dx / distance) * game.boss.speed * deltaTime;
        game.boss.y += (dy / distance) * game.boss.speed * deltaTime;
    }
    
    // Skjóta á leikmanni
    if (now - game.boss.lastShot > game.boss.shootDelay) {
        game.boss.lastShot = now;
        
        // Búa til skot
        const bullet = {
            x: game.boss.x + 30,  // Miðja boss
            y: game.boss.y + 30,
            dx: dx / distance,
            dy: dy / distance,
            speed: 250,
            size: 8
        };
        
        game.bossBullets.push(bullet);
    }
}

// Uppfæra boss skot
function updateBossBullets(deltaTime) {
    for (let i = game.bossBullets.length - 1; i >= 0; i--) {
        const bullet = game.bossBullets[i];
        
        // Hreyfa skot
        bullet.x += bullet.dx * bullet.speed * deltaTime;
        bullet.y += bullet.dy * bullet.speed * deltaTime;
        
        // Fjarlægja ef fyrir utan kort
        if (bullet.x < 0 || bullet.x > MAP_WIDTH * TILE_SIZE ||
            bullet.y < 0 || bullet.y > MAP_HEIGHT * TILE_SIZE) {
            game.bossBullets.splice(i, 1);
            continue;
        }
        
        // Athuga collision með steinum
        const tileX = Math.floor(bullet.x / TILE_SIZE);
        const tileY = Math.floor(bullet.y / TILE_SIZE);
        if (game.map[tileY] && game.map[tileY][tileX] > 0) {
            game.bossBullets.splice(i, 1);
            continue;
        }
        
        // Athuga collision með leikmanni
        const dx = bullet.x - game.player.x - TILE_SIZE/2;
        const dy = bullet.y - game.player.y - TILE_SIZE/2;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        const now = Date.now();
        if (distance < 20 && now > game.player.invulnerableUntil) {
            // Leikmaður missir hjarta
            game.player.health--;
            game.player.invulnerableUntil = now + 2000;
            
            // Fjarlægja skot
            game.bossBullets.splice(i, 1);
            
            if (game.player.health <= 0) {
                game.state = 'gameover';
            }
        }
    }
}

// Teikna styttu
function drawStatue() {
    if (game.statue && !game.statue.awakened) {
        const screenX = Math.floor(game.statue.x * TILE_SIZE - game.camera.x);
        const screenY = Math.floor(game.statue.y * TILE_SIZE - game.camera.y);
        
        // Athuga hvort stytta sé sýnileg
        if (screenX >= -TILE_SIZE && screenX < CANVAS_WIDTH &&
            screenY >= -TILE_SIZE && screenY < CANVAS_HEIGHT) {
            
            if (game.sprites.statue) {
                ctx.drawImage(game.sprites.statue, screenX, screenY);
            } else {
                // Fallback
                ctx.fillStyle = '#666666';
                ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            }
        }
    }
}

// Teikna boss
function drawBoss() {
    if (game.boss && game.boss.health > 0) {
        const screenX = Math.floor(game.boss.x - game.camera.x);
        const screenY = Math.floor(game.boss.y - game.camera.y);
        
        // Athuga hvort boss sé sýnilegur
        if (screenX >= -60 && screenX < CANVAS_WIDTH &&
            screenY >= -60 && screenY < CANVAS_HEIGHT) {
            
            // Blink effect ef stunned
            const now = Date.now();
            if (now < game.boss.stunUntil && Math.floor(now / 100) % 2) {
                ctx.globalAlpha = 0.5;
            }
            
            if (game.sprites.boss) {
                ctx.drawImage(game.sprites.boss, screenX, screenY);
            } else {
                // Fallback
                ctx.fillStyle = '#cc0000';
                ctx.fillRect(screenX, screenY, 60, 60);
            }
            
            ctx.globalAlpha = 1;
            
            // Teikna health bar
            const barWidth = 60;
            const barHeight = 6;
            const barY = screenY - 10;
            
            // Bakgrunnur
            ctx.fillStyle = '#000000';
            ctx.fillRect(screenX, barY, barWidth, barHeight);
            
            // Health
            const healthPercent = game.boss.health / game.boss.maxHealth;
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(screenX, barY, barWidth * healthPercent, barHeight);
        }
    }
}

// Teikna boss skot
function drawBossBullets() {
    ctx.fillStyle = '#ff00ff';  // Fjólublá skot
    game.bossBullets.forEach(bullet => {
        const screenX = bullet.x - game.camera.x;
        const screenY = bullet.y - game.camera.y;
        
        // Teikna sem hring
        ctx.beginPath();
        ctx.arc(screenX, screenY, bullet.size / 2, 0, Math.PI * 2);
        ctx.fill();
    });
}

// Byrjunarskjár
function drawMenu() {
    // Dökkur bakgrunnur
    ctx.fillStyle = '#2d5016';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Titill
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 60px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('DRAUGAGANGUR', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 100);
    
    // Undirlína
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(CANVAS_WIDTH / 2 - 200, CANVAS_HEIGHT / 2 - 70);
    ctx.lineTo(CANVAS_WIDTH / 2 + 200, CANVAS_HEIGHT / 2 - 70);
    ctx.stroke();
    
    // Leiðbeiningar
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px Arial';
    ctx.fillText('Finndu styttuna og sigraðu bossinn!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);
    
    // Byrja takki
    const buttonWidth = 200;
    const buttonHeight = 50;
    const buttonX = CANVAS_WIDTH / 2 - buttonWidth / 2;
    const buttonY = CANVAS_HEIGHT / 2 + 40;
    
    ctx.fillStyle = '#4CAF50';
    ctx.fillRect(buttonX, buttonY, buttonWidth, buttonHeight);
    
    ctx.strokeStyle = '#45a049';
    ctx.lineWidth = 3;
    ctx.strokeRect(buttonX, buttonY, buttonWidth, buttonHeight);
    
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px Arial';
    ctx.fillText('BYRJA', CANVAS_WIDTH / 2, buttonY + buttonHeight / 2);
    
    // Vista takka staðsetningu
    game.startButton = {
        x: buttonX,
        y: buttonY,
        width: buttonWidth,
        height: buttonHeight
    };
}

// Victory skjár
function drawVictory() {
    // Dökkur bakgrunnur
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Victory texti
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 60px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SIGUR!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 50);
    
    // Stig
    ctx.fillStyle = '#ffffff';
    ctx.font = '30px Arial';
    ctx.fillText(`Heildar stig: ${game.player.score}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);
    
    // Takki
    const buttonWidth = 200;
    const buttonHeight = 50;
    const buttonX = CANVAS_WIDTH / 2 - buttonWidth / 2;
    const buttonY = CANVAS_HEIGHT / 2 + 80;
    
    ctx.fillStyle = '#4CAF50';
    ctx.fillRect(buttonX, buttonY, buttonWidth, buttonHeight);
    
    ctx.strokeStyle = '#45a049';
    ctx.lineWidth = 3;
    ctx.strokeRect(buttonX, buttonY, buttonWidth, buttonHeight);
    
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px Arial';
    ctx.fillText('BYRJA AFTUR', CANVAS_WIDTH / 2, buttonY + buttonHeight / 2);
    
    game.restartButton = {
        x: buttonX,
        y: buttonY,
        width: buttonWidth,
        height: buttonHeight
    };
}

// Teikna game over skjá
function drawGameOver() {
    // Dökkur bakgrunnur með transparency
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Game Over texti
    ctx.fillStyle = '#ff4444';
    ctx.font = 'bold 60px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LEIKUR BÚINN', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 50);
    
    // Leiðbeiningar
    ctx.fillStyle = '#ffffff';
    ctx.font = '24px Arial';
    ctx.fillText('Þú misstir öll hjörtun þín!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);
    
    // Teiknum takka
    const buttonWidth = 200;
    const buttonHeight = 50;
    const buttonX = CANVAS_WIDTH / 2 - buttonWidth / 2;
    const buttonY = CANVAS_HEIGHT / 2 + 80;
    
    // Teiknum takka bakgrunn
    ctx.fillStyle = '#4CAF50';
    ctx.fillRect(buttonX, buttonY, buttonWidth, buttonHeight);
    
    // Takka rammi
    ctx.strokeStyle = '#45a049';
    ctx.lineWidth = 3;
    ctx.strokeRect(buttonX, buttonY, buttonWidth, buttonHeight);
    
    // Takka texti
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px Arial';
    ctx.fillText('BYRJA AFTUR', CANVAS_WIDTH / 2, buttonY + buttonHeight / 2);
    
    // Vista takka staðsetningu fyrir músarklikk
    game.restartButton = {
        x: buttonX,
        y: buttonY,
        width: buttonWidth,
        height: buttonHeight
    };
}

// Keyboard event listeners
window.addEventListener('keydown', (e) => {
    game.keys[e.key] = true;
    
    // Komum í veg fyrir að síðan scrolli með örvatökkum
    if(['w', 'a', 's', 'd', 'W', 'A', 'S', 'D', ' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
    }
    
    // Skjótum með örvatökkum
    if (game.state === 'playing') {
        if (e.key === 'ArrowUp') {
            game.player.aimDirection = 'up';
            shoot();
        }
        if (e.key === 'ArrowDown') {
            game.player.aimDirection = 'down';
            shoot();
        }
        if (e.key === 'ArrowLeft') {
            game.player.aimDirection = 'left';
            shoot();
        }
        if (e.key === 'ArrowRight') {
            game.player.aimDirection = 'right';
            shoot();
        }
    }
});

window.addEventListener('keyup', (e) => {
    game.keys[e.key] = false;
});

// Músarklikk fyrir takka
canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Start takki í menu
    if (game.state === 'menu' && game.startButton) {
        if (x >= game.startButton.x && x <= game.startButton.x + game.startButton.width &&
            y >= game.startButton.y && y <= game.startButton.y + game.startButton.height) {
            game.state = 'playing';
        }
    }
    
    // Restart takki
    if ((game.state === 'gameover' || game.state === 'victory') && game.restartButton) {
        // Athugum hvort klikkað var á takkann
        if (x >= game.restartButton.x && x <= game.restartButton.x + game.restartButton.width &&
            y >= game.restartButton.y && y <= game.restartButton.y + game.restartButton.height) {
            // Endurhlaðum síðu
            location.reload();
        }
    }
});

// Breytum músarbendli í hand þegar yfir takka
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    let overButton = false;
    
    // Start takki
    if (game.state === 'menu' && game.startButton) {
        if (x >= game.startButton.x && x <= game.startButton.x + game.startButton.width &&
            y >= game.startButton.y && y <= game.startButton.y + game.startButton.height) {
            overButton = true;
        }
    }
    
    // Restart takki
    if ((game.state === 'gameover' || game.state === 'victory') && game.restartButton) {
        if (x >= game.restartButton.x && x <= game.restartButton.x + game.restartButton.width &&
            y >= game.restartButton.y && y <= game.restartButton.y + game.restartButton.height) {
            overButton = true;
        }
    }
    
    canvas.style.cursor = overButton ? 'pointer' : 'default';
});

// Byrjum leikinn þegar síðan hleðst
window.addEventListener('load', init);