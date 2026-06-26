// Luna Miner - HTML5 2D Canvas Retro Mining Mini-Game
const GameState = {
    coins: 0,
    pickaxe: 'wooden', // 'wooden', 'stone', 'iron', 'diamond', 'netherite'
    pickaxePower: 1,
    inventory: {
        dirt: 0,
        stone: 0,
        coal: 0,
        iron: 0,
        gold: 0,
        redstone: 0,
        diamond: 0,
        obsidian: 0
    },
    currentBlock: {
        type: 'grass',
        name: 'Grass Block',
        maxHp: 5,
        hp: 5,
        colorBase: '#8b5a2b',
        colorDetail: '#2ecc71'
    }
};

// Block definition library
const BLOCKS = [
    { type: 'grass', name: 'Grass Block', hp: 5, value: 1 },
    { type: 'dirt', name: 'Dirt Block', hp: 6, value: 1 },
    { type: 'stone', name: 'Stone Block', hp: 12, value: 2 },
    { type: 'coal', name: 'Coal Ore', hp: 20, value: 5 },
    { type: 'iron', name: 'Iron Ore', hp: 40, value: 15 },
    { type: 'gold', name: 'Gold Ore', hp: 80, value: 40 },
    { type: 'redstone', name: 'Redstone Ore', hp: 120, value: 65 },
    { type: 'diamond', name: 'Diamond Ore', hp: 250, value: 200 },
    { type: 'obsidian', name: 'Obsidian', hp: 600, value: 500 }
];

const PICKAXES = {
    wooden: { name: 'Wooden Pickaxe', power: 1, color: '#a0522d' },
    stone: { name: 'Stone Pickaxe', power: 2, color: '#7f8c8d' },
    iron: { name: 'Iron Pickaxe', power: 4, color: '#bdc3c7' },
    diamond: { name: 'Diamond Pickaxe', power: 10, color: '#00d2ff' },
    netherite: { name: 'Netherite Pickaxe', power: 25, color: '#34282c' }
};

let gameCanvas = null;
let gameCtx = null;
let gameParticles = [];
let gameFloatingTexts = [];
let gameBlockSquish = 1.0;
let isMining = false;
let gameAudioCtx = null;

// Initialize Game
window.addEventListener('DOMContentLoaded', () => {
    gameCanvas = document.getElementById('gameCanvas');
    if (!gameCanvas) return;
    
    gameCtx = gameCanvas.getContext('2d');
    
    // Disable smooth rendering for crisp pixel art!
    gameCtx.imageSmoothingEnabled = false;
    
    // Load local storage if exists
    loadGameData();
    
    // Mouse Event Listeners
    gameCanvas.addEventListener('mousedown', handleGameClick);
    
    // Render loop
    requestAnimationFrame(gameTick);
    
    updateGameUI();
});

// Load / Save Logic
function loadGameData() {
    const saved = localStorage.getItem('luna_miner_save');
    if (saved) {
        try {
            const data = JSON.parse(saved);
            GameState.coins = data.coins || 0;
            GameState.pickaxe = data.pickaxe || 'wooden';
            GameState.pickaxePower = PICKAXES[GameState.pickaxe].power;
            GameState.inventory = { ...GameState.inventory, ...data.inventory };
        } catch(e) {
            console.error("Failed to parse game save data, resetting.");
        }
    }
    selectRandomBlock();
}

function saveGameData() {
    localStorage.setItem('luna_miner_save', JSON.stringify({
        coins: GameState.coins,
        pickaxe: GameState.pickaxe,
        inventory: GameState.inventory
    }));
}

// Select next block to mine based on pickaxe tier (higher picks unlock deeper ores)
function selectRandomBlock() {
    let pool = [BLOCKS[0], BLOCKS[1]]; // Grass and dirt always available
    
    const power = GameState.pickaxePower;
    if (power >= 2) pool.push(BLOCKS[2], BLOCKS[3]); // Stone, Coal
    if (power >= 4) pool.push(BLOCKS[4], BLOCKS[5]); // Iron, Redstone
    if (power >= 10) pool.push(BLOCKS[6], BLOCKS[7]); // Gold, Diamond
    if (power >= 25) pool.push(BLOCKS[8]); // Obsidian
    
    // Weighted random selection: favor harder blocks as progress expands
    const selected = pool[Math.floor(Math.random() * pool.length)];
    
    GameState.currentBlock = {
        type: selected.type,
        name: selected.name,
        maxHp: selected.hp,
        hp: selected.hp,
        value: selected.value
    };
    
    if (document.getElementById('gameCurrentBlockText')) {
        document.getElementById('gameCurrentBlockText').innerText = selected.name;
    }
}

// Synthesize sound effects (Web Audio API)
function playSound(type) {
    try {
        if (!gameAudioCtx) {
            gameAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (gameAudioCtx.state === 'suspended') {
            gameAudioCtx.resume();
        }
        
        const osc = gameAudioCtx.createOscillator();
        const gain = gameAudioCtx.createGain();
        osc.connect(gain);
        gain.connect(gameAudioCtx.destination);
        
        if (type === 'hit') {
            // Short wooden/stone hit sound
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(150, gameAudioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(40, gameAudioCtx.currentTime + 0.1);
            gain.gain.setValueAtTime(0.2, gameAudioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, gameAudioCtx.currentTime + 0.1);
            osc.start();
            osc.stop(gameAudioCtx.currentTime + 0.1);
        } else if (type === 'break') {
            // Deeper cracking/crumbling break sound
            osc.type = 'sine';
            osc.frequency.setValueAtTime(80, gameAudioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(200, gameAudioCtx.currentTime + 0.18);
            gain.gain.setValueAtTime(0.25, gameAudioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, gameAudioCtx.currentTime + 0.18);
            osc.start();
            osc.stop(gameAudioCtx.currentTime + 0.18);
        } else if (type === 'upgrade') {
            // Nice double leveling tone
            osc.type = 'sine';
            osc.frequency.setValueAtTime(261.63, gameAudioCtx.currentTime); // C4
            osc.frequency.setValueAtTime(329.63, gameAudioCtx.currentTime + 0.1); // E4
            osc.frequency.setValueAtTime(523.25, gameAudioCtx.currentTime + 0.2); // C5
            gain.gain.setValueAtTime(0.15, gameAudioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, gameAudioCtx.currentTime + 0.4);
            osc.start();
            osc.stop(gameAudioCtx.currentTime + 0.4);
        }
    } catch (e) {
        // Audio context unsupported or blocked
    }
}

// Mouse Click Event
function handleGameClick(e) {
    const rect = gameCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Scale coords to canvas logical resolution
    const logicalX = (x / rect.width) * gameCanvas.width;
    const logicalY = (y / rect.height) * gameCanvas.height;
    
    // Block bounds
    const bx = gameCanvas.width / 2 - 80;
    const by = gameCanvas.height / 2 - 80;
    const bw = 160;
    const bh = 160;
    
    if (logicalX >= bx && logicalX <= bx + bw && logicalY >= by && logicalY <= by + bh) {
        mineBlock();
    }
}

// Damage Calculation
function mineBlock() {
    const damage = GameState.pickaxePower;
    GameState.currentBlock.hp -= damage;
    
    // Trigger block squeeze animation
    gameBlockSquish = 0.88;
    
    // Play hitting sound
    playSound('hit');
    
    // Create particles at hit point
    const bx = gameCanvas.width / 2;
    const by = gameCanvas.height / 2;
    createBlockParticles(bx, by, GameState.currentBlock.type);
    
    if (GameState.currentBlock.hp <= 0) {
        breakBlock();
    } else {
        // Floating health decrease text
        createFloatingText(`-${damage}`, bx + (Math.random() - 0.5)*40, by - 60, '#ff4757');
    }
    
    updateGameUI();
}

// Block broken: gain reward and switch blocks
function breakBlock() {
    playSound('break');
    
    const bx = gameCanvas.width / 2;
    const by = gameCanvas.height / 2;
    
    // Generate massive particle shower
    createBlockParticles(bx, by, GameState.currentBlock.type, 35);
    
    // Determine drops
    const type = GameState.currentBlock.type;
    const rewardCount = 1 + Math.floor(Math.random() * 2); // 1-2 items
    
    if (type === 'grass') {
        GameState.inventory.dirt += rewardCount;
        createFloatingText(`+${rewardCount} Dirt`, bx, by - 10, '#8b5a2b');
    } else {
        GameState.inventory[type] += rewardCount;
        createFloatingText(`+${rewardCount} ${GameState.currentBlock.name.replace(' Block', '')}`, bx, by - 10, '#00d2ff');
    }
    
    // Pop block size up slightly
    gameBlockSquish = 1.25;
    
    saveGameData();
    selectRandomBlock();
}

// UI Sync
function updateGameUI() {
    if (document.getElementById('gameCoinsText')) {
        document.getElementById('gameCoinsText').innerText = formatNumber(GameState.coins);
    }
    if (document.getElementById('gamePickaxeText')) {
        const pickName = PICKAXES[GameState.pickaxe].name;
        document.getElementById('gamePickaxeText').innerText = pickName;
        document.getElementById('gamePickaxeText').style.color = PICKAXES[GameState.pickaxe].color;
    }
    if (document.getElementById('gameBlockHealthText')) {
        const percent = Math.max(0, Math.ceil((GameState.currentBlock.hp / GameState.currentBlock.maxHp) * 100));
        document.getElementById('gameBlockHealthText').innerText = `${percent}%`;
    }
    
    // Update pickaxe upgrade buttons disable states
    const upgrades = ['stone', 'iron', 'diamond', 'netherite'];
    const costs = { stone: 100, iron: 400, diamond: 1500, netherite: 5000 };
    
    upgrades.forEach(up => {
        const btn = document.getElementById(`btn-up-${up}`);
        if (!btn) return;
        
        // Disable if already owned or not enough coins
        const isOwned = checkUpgradeOwned(up);
        const cost = costs[up];
        
        if (isOwned) {
            btn.innerText = 'Owned';
            btn.disabled = true;
            btn.style.background = '#32ff7e';
        } else {
            btn.innerText = `Buy`;
            if (GameState.coins < cost) {
                btn.disabled = true;
            } else {
                btn.disabled = false;
            }
        }
    });
}

function checkUpgradeOwned(tier) {
    const tierPriority = { wooden: 0, stone: 1, iron: 2, diamond: 3, netherite: 4 };
    return tierPriority[GameState.pickaxe] >= tierPriority[tier];
}

// Upgrade Pickaxe Trigger
function gameBuyUpgrade(tier, cost) {
    if (GameState.coins >= cost && !checkUpgradeOwned(tier)) {
        GameState.coins -= cost;
        GameState.pickaxe = tier;
        GameState.pickaxePower = PICKAXES[tier].power;
        
        playSound('upgrade');
        createFloatingText('UPGRADED!', gameCanvas.width / 2, gameCanvas.height / 2 - 80, '#f1c40f');
        
        saveGameData();
        updateGameUI();
        selectRandomBlock();
    }
}

// Sell Items Loop
function gameSellAll() {
    const prices = {
        dirt: 1,
        stone: 2,
        coal: 5,
        iron: 15,
        gold: 40,
        redstone: 65,
        diamond: 200,
        obsidian: 500
    };
    
    let totalEarnings = 0;
    for (let key in GameState.inventory) {
        const count = GameState.inventory[key];
        if (count > 0) {
            totalEarnings += count * prices[key];
            GameState.inventory[key] = 0;
        }
    }
    
    if (totalEarnings > 0) {
        GameState.coins += totalEarnings;
        playSound('upgrade');
        createFloatingText(`+${totalEarnings} Coins!`, gameCanvas.width / 2, gameCanvas.height / 2 - 60, '#2ecc71');
        saveGameData();
        updateGameUI();
    } else {
        createFloatingText(`No ores to sell!`, gameCanvas.width / 2, gameCanvas.height / 2 - 60, '#ff4757');
    }
}

// Particle System
function createBlockParticles(x, y, blockType, count = 10) {
    let colors = ['#8b5a2b', '#734a22']; // default dirt
    
    if (blockType === 'grass') colors = ['#2ecc71', '#27ae60', '#8b5a2b'];
    else if (blockType === 'stone') colors = ['#7f8c8d', '#95a5a6', '#6c7a89'];
    else if (blockType === 'coal') colors = ['#7f8c8d', '#2c3e50', '#1a1a1a'];
    else if (blockType === 'iron') colors = ['#7f8c8d', '#bdc3c7', '#dfc4b5'];
    else if (blockType === 'gold') colors = ['#7f8c8d', '#f1c40f', '#f39c12'];
    else if (blockType === 'redstone') colors = ['#7f8c8d', '#ff4757', '#e74c3c'];
    else if (blockType === 'diamond') colors = ['#7f8c8d', '#00d2ff', '#e0ffff'];
    else if (blockType === 'obsidian') colors = ['#34282c', '#4a0e4e', '#2c1a30'];
    
    for (let i = 0; i < count; i++) {
        gameParticles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 8,
            vy: (Math.random() - 0.5) * 8 - 4, // spray upward
            color: colors[Math.floor(Math.random() * colors.length)],
            size: 4 + Math.random() * 6,
            life: 1.0,
            decay: 0.03 + Math.random() * 0.04
        });
    }
}

function createFloatingText(text, x, y, color) {
    gameFloatingTexts.push({
        text: text,
        x: x,
        y: y,
        vy: -1.2,
        color: color,
        alpha: 1.0,
        decay: 0.02
    });
}

// Game Canvas Animation Frame Loop
function gameTick() {
    requestAnimationFrame(gameTick);
    
    if (!gameCtx) return;
    
    // Draw Game Background
    drawGameBackground();
    
    // Render Center block
    drawMiningBlock();
    
    // Render cracks overlay
    drawMiningCracks();
    
    // Render Particle Engine
    updateAndDrawParticles();
    
    // Render Floating Text Engine
    updateAndDrawFloatingTexts();
    
    // Restore Block Squish factor slowly
    gameBlockSquish += (1.0 - gameBlockSquish) * 0.15;
}

function drawGameBackground() {
    // Solid deep stone gray base
    gameCtx.fillStyle = '#141419';
    gameCtx.fillRect(0, 0, gameCanvas.width, gameCanvas.height);
    
    // Simple pixelated grid/sky aesthetic
    gameCtx.strokeStyle = 'rgba(255, 255, 255, 0.015)';
    gameCtx.lineWidth = 1;
    const grid = 40;
    for (let x = 0; x < gameCanvas.width; x += grid) {
        gameCtx.beginPath();
        gameCtx.moveTo(x, 0);
        gameCtx.lineTo(x, gameCanvas.height);
        gameCtx.stroke();
    }
    for (let y = 0; y < gameCanvas.height; y += grid) {
        gameCtx.beginPath();
        gameCtx.moveTo(0, y);
        gameCtx.lineTo(gameCanvas.width, y);
        gameCtx.stroke();
    }
    
    // Decorative frame
    gameCtx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    gameCtx.lineWidth = 4;
    gameCtx.strokeRect(2, 2, gameCanvas.width - 4, gameCanvas.height - 4);
}

function drawMiningBlock() {
    const size = 150 * gameBlockSquish;
    const x = gameCanvas.width / 2 - size / 2;
    const y = gameCanvas.height / 2 - size / 2;
    
    const type = GameState.currentBlock.type;
    
    gameCtx.save();
    
    // Render shadow under block
    gameCtx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    gameCtx.fillRect(gameCanvas.width / 2 - 60, gameCanvas.height / 2 + 65, 120, 20);

    // Draw customized voxel design depending on type
    if (type === 'grass') {
        // Dirt core
        gameCtx.fillStyle = '#8b5a2b';
        gameCtx.fillRect(x, y, size, size);
        // Grass top
        gameCtx.fillStyle = '#2ecc71';
        gameCtx.fillRect(x, y, size, size * 0.25);
        // Hanging grass blades
        gameCtx.fillStyle = '#27ae60';
        const steps = 10;
        const stepW = size / steps;
        for (let i = 0; i < steps; i++) {
            const h = (i % 2 === 0) ? size * 0.35 : size * 0.28;
            gameCtx.fillRect(x + i * stepW, y, stepW, h);
        }
    } else if (type === 'dirt') {
        gameCtx.fillStyle = '#8b5a2b';
        gameCtx.fillRect(x, y, size, size);
        
        // Dirt pebble details
        gameCtx.fillStyle = '#5c3a1a';
        gameCtx.fillRect(x + size*0.2, y + size*0.2, size*0.15, size*0.15);
        gameCtx.fillRect(x + size*0.6, y + size*0.7, size*0.12, size*0.12);
        gameCtx.fillRect(x + size*0.75, y + size*0.3, size*0.1, size*0.1);
    } else if (type === 'stone') {
        gameCtx.fillStyle = '#7f8c8d';
        gameCtx.fillRect(x, y, size, size);
        // Cobble border highlights
        gameCtx.fillStyle = '#95a5a6';
        gameCtx.fillRect(x, y, size, size*0.08);
        gameCtx.fillRect(x, y, size*0.08, size);
        gameCtx.fillStyle = '#5c6366';
        gameCtx.fillRect(x + size*0.92, y, size*0.08, size);
        gameCtx.fillRect(x, y + size*0.92, size, size*0.08);
    } else {
        // It's an ore! (stone base + custom colored pixel fragments)
        gameCtx.fillStyle = '#7f8c8d';
        gameCtx.fillRect(x, y, size, size);
        
        // Choose ore core color
        let oreColor = '#2c3e50'; // coal
        if (type === 'iron') oreColor = '#dfc4b5';
        else if (type === 'gold') oreColor = '#f1c40f';
        else if (type === 'redstone') oreColor = '#ff4757';
        else if (type === 'diamond') oreColor = '#00d2ff';
        else if (type === 'obsidian') oreColor = '#34282c';
        
        if (type === 'obsidian') {
            gameCtx.fillStyle = '#2c1a30';
            gameCtx.fillRect(x, y, size, size);
            // Purple crystalline highlights
            gameCtx.fillStyle = '#4a0e4e';
            gameCtx.fillRect(x + size*0.1, y + size*0.1, size*0.3, size*0.3);
            gameCtx.fillRect(x + size*0.6, y + size*0.5, size*0.25, size*0.35);
            gameCtx.fillStyle = '#661f70';
            gameCtx.fillRect(x + size*0.25, y + size*0.25, size*0.1, size*0.1);
            gameCtx.fillRect(x + size*0.65, y + size*0.6, size*0.15, size*0.15);
        } else {
            // Draw standard mineral clusters
            gameCtx.fillStyle = oreColor;
            // Draw multiple pixels clusters
            gameCtx.fillRect(x + size*0.15, y + size*0.2, size*0.2, size*0.15);
            gameCtx.fillRect(x + size*0.25, y + size*0.3, size*0.15, size*0.2);
            
            gameCtx.fillRect(x + size*0.6, y + size*0.15, size*0.2, size*0.2);
            
            gameCtx.fillRect(x + size*0.55, y + size*0.6, size*0.25, size*0.15);
            gameCtx.fillRect(x + size*0.65, y + size*0.7, size*0.12, size*0.15);
            
            gameCtx.fillRect(x + size*0.2, y + size*0.65, size*0.15, size*0.15);
        }
    }
    
    // Draw outer block border outline
    gameCtx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
    gameCtx.lineWidth = 3;
    gameCtx.strokeRect(x, y, size, size);
    
    gameCtx.restore();
}

function drawMiningCracks() {
    const hpPercent = GameState.currentBlock.hp / GameState.currentBlock.maxHp;
    if (hpPercent >= 1.0) return;
    
    const size = 150 * gameBlockSquish;
    const x = gameCanvas.width / 2 - size / 2;
    const y = gameCanvas.height / 2 - size / 2;
    
    // Choose crack phase based on damage percentage
    let crackPhase = 0;
    if (hpPercent < 0.25) crackPhase = 3;
    else if (hpPercent < 0.5) crackPhase = 2;
    else if (hpPercent < 0.8) crackPhase = 1;
    else return; // no visible cracks yet

    gameCtx.save();
    gameCtx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
    gameCtx.lineWidth = 3 * gameBlockSquish;
    
    // Draw crack lines mapping the block face
    if (crackPhase >= 1) {
        // Phase 1: simple diagonal center fractures
        gameCtx.beginPath();
        gameCtx.moveTo(x + size*0.3, y + size*0.3);
        gameCtx.lineTo(x + size*0.7, y + size*0.7);
        gameCtx.stroke();
    }
    if (crackPhase >= 2) {
        // Phase 2: branches spreading outward
        gameCtx.beginPath();
        gameCtx.moveTo(x + size*0.3, y + size*0.3);
        gameCtx.lineTo(x + size*0.1, y + size*0.5);
        gameCtx.moveTo(x + size*0.7, y + size*0.7);
        gameCtx.lineTo(x + size*0.9, y + size*0.4);
        gameCtx.stroke();
    }
    if (crackPhase >= 3) {
        // Phase 3: heavy shattering look
        gameCtx.beginPath();
        gameCtx.moveTo(x + size*0.5, y + size*0.1);
        gameCtx.lineTo(x + size*0.5, y + size*0.9);
        gameCtx.moveTo(x + size*0.1, y + size*0.5);
        gameCtx.lineTo(x + size*0.9, y + size*0.5);
        gameCtx.stroke();
    }
    gameCtx.restore();
}

function updateAndDrawParticles() {
    for (let i = gameParticles.length - 1; i >= 0; i--) {
        const p = gameParticles[i];
        
        // Apply physics
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.35; // gravity pull
        p.life -= p.decay;
        
        if (p.life <= 0) {
            gameParticles.splice(i, 1);
            continue;
        }
        
        // Draw pixel block particle
        gameCtx.fillStyle = p.color;
        gameCtx.globalAlpha = p.life;
        gameCtx.fillRect(p.x - p.size/2, p.y - p.size/2, p.size, p.size);
    }
    gameCtx.globalAlpha = 1.0; // reset
}

function updateAndDrawFloatingTexts() {
    gameCtx.save();
    gameCtx.font = 'bold 15px "Press Start 2P", monospace';
    
    for (let i = gameFloatingTexts.length - 1; i >= 0; i--) {
        const t = gameFloatingTexts[i];
        
        t.y += t.vy;
        t.alpha -= t.decay;
        
        if (t.alpha <= 0) {
            gameFloatingTexts.splice(i, 1);
            continue;
        }
        
        // Draw text shadows for readability
        gameCtx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        gameCtx.globalAlpha = t.alpha;
        gameCtx.fillText(t.text, t.x + 2, t.y + 2);
        
        // Main text
        gameCtx.fillStyle = t.color;
        gameCtx.fillText(t.text, t.x, t.y);
    }
    gameCtx.restore();
}

// Numerical formatter utility
function formatNumber(num) {
    if (num >= 1e6) {
        return (num / 1e6).toFixed(1) + 'M';
    }
    if (num >= 1e3) {
        return (num / 1e3).toFixed(1) + 'K';
    }
    return num.toLocaleString();
}
