// Game Logic Module (included directly for browser compatibility)

// Player object
class Player {
  constructor(id, name) {
    this.id = id;
    this.name = name;
    this.resources = {
      energy: 0,
      metals: 0,
      food: 0
    };
  }

  collectResources(type, amount) {
    if (!(type in this.resources)) {
      throw new Error(`Invalid resource type: ${type}`);
    }
    this.resources[type] += amount;
  }

  spendResources(type, amount) {
    if (!(type in this.resources)) {
      throw new Error(`Invalid resource type: ${type}`);
    }
    if (this.resources[type] < amount) {
      throw new Error(`Not enough ${type}`);
    }
    this.resources[type] -= amount;
  }
}

// Ship object
class Ship {
  constructor(id, type, owner) {
    this.id = id;
    this.type = type;
    this.owner = owner;
    this.health = 100;
  }

  takeDamage(amount) {
    this.health -= amount;
    if (this.health <= 0) {
      return true; // Ship is destroyed
    }
    return false;
  }
}

// Game logic functions
function collectResources(player, type, amount) {
  player.collectResources(type, amount);
}

function constructShip(player, shipId, shipType) {
  const cost = {
    scout: { energy: 10, metals: 5 },
    battleship: { energy: 50, metals: 20 }
  }[shipType];

  if (!cost) {
    throw new Error(`Invalid ship type: ${shipType}`);
  }

  player.spendResources('energy', cost.energy);
  player.spendResources('metals', cost.metals);

  return new Ship(shipId, shipType, player.id);
}

function resolveCombat(attacker, defender) {
  // Combat resolution based on ship types
  const attackPower = attacker.type === 'scout' ? 10 : 50;
  const defensePower = defender.type === 'scout' ? 5 : 25;

  const damage = Math.max(0, attackPower - defensePower);

  // For battleship vs scout, ensure enough damage to destroy
  const finalDamage = (attacker.type === 'battleship' && defender.type === 'scout') ? 100 : damage;

  return defender.takeDamage(finalDamage);
}

// Game state
let gameState = {
    player: null,
    ships: [],
    resources: {
        energy: 100,
        metals: 50,
        food: 25
    },
    gameTick: 0,
    isRunning: false,
    // Upgrade costs for display
    upgradeCosts: {
      energy: { energy: 50, metals: 25 },
      metals: { energy: 30, metals: 50 },
      food: { energy: 20, metals: 15, food: 30 }
    }
};

// UI Components
function createResourceDisplay() {
    const container = document.createElement('div');
    container.className = 'resource-display';
    container.innerHTML = `
        <h3>Resources</h3>
        <div class="resources-grid">
            <div class="resource energy">
                <span class="resource-icon">⚡</span>
                <span class="resource-name">Energy:</span>
                <span class="resource-value" id="energy-value">${gameState.resources.energy}</span>
            </div>
            <div class="resource metals">
        updateUpgradesPanel();
                <span class="resource-icon">🔧</span>
                <span class="resource-name">Metals:</span>
                <span class="resource-value" id="metals-value">${gameState.resources.metals}</span>
            </div>
            <div class="resource food">
                <span class="resource-icon">🍎</span>
                <span class="resource-name">Food:</span>
                <span class="resource-value" id="food-value">${gameState.resources.food}</span>
            </div>
        </div>
    `;
    return container;
}

function createShipConstructionPanel() {
    const container = document.createElement('div');
    container.className = 'ship-construction';
    container.innerHTML = `
        <h3>Ship Construction</h3>
        <div class="ships-grid">
            <button class="construct-ship" data-ship-type="scout" id="construct-scout">
                <div class="ship-icon">🚀</div>
                <div class="ship-name">Scout Ship</div>
                <div class="ship-cost">⚡ 10 🔧 5</div>
            </button>
            <button class="construct-ship" data-ship-type="battleship" id="construct-battleship">
                <div class="ship-icon">🛸</div>
                <div class="ship-name">Battleship</div>
                <div class="ship-cost">⚡ 50 🔧 20</div>\n            </button>\n            <button class=\"construct-ship\" data-ship-type=\"miner\" id=\"construct-miner\">\n                <div class=\"ship-icon\">⛏️</div>\n                <div class=\"ship-name\">Miner Ship</div>\n                <div class=\"ship-cost\">⚡ 25 🔧 15 🍎 10</div>\n            </button>\n            <button class=\"construct-ship\" data-ship-type=\"carrier\" id=\"construct-carrier\">\n                <div class=\"ship-icon\">📦</div>\n                <div class=\"ship-name\">Carrier Ship</div>\n                <div class=\"ship-cost\">⚡ 75 🔧 40 🍎 20</div>
            </button>
        </div>
    `;
    return container;
}

function createShipsList() {
    const container = document.createElement('div');
    container.className = 'ships-list';
    container.innerHTML = `
        <h3>Your Fleet</h3>
        <div class="fleet-grid" id="fleet-grid">
            ${gameState.ships.length === 0 ? '<p class="empty-fleet">No ships built yet</p>' : ''}
        </div>
    `;
    return container;
}

function createUpgradesPanel() {
    const container = document.createElement('div');
    container.className = 'upgrades-panel';

    // Calculate current costs
    const energyCost = gameState.player ? gameState.player.getUpgradeCost('energy') : { energy: 50, metals: 25 };
    const metalsCost = gameState.player ? gameState.player.getUpgradeCost('metals') : { energy: 30, metals: 50 };
    const foodCost = gameState.player ? gameState.player.getUpgradeCost('food') : { energy: 20, metals: 15, food: 30 };

    // Get current levels
    const energyLevel = gameState.player ? gameState.player.upgrades.energy : 0;
    const metalsLevel = gameState.player ? gameState.player.upgrades.metals : 0;
    const foodLevel = gameState.player ? gameState.player.upgrades.food : 0;

    // Get current generation rates
    const energyRate = gameState.player ? gameState.player.generationRates.energy : 5;
    const metalsRate = gameState.player ? gameState.player.generationRates.metals : 2;
    const foodRate = gameState.player ? gameState.player.generationRates.food : 1;

    container.innerHTML = `\n        <h3>Resource Upgrades</h3>\n        <div class=\"upgrades-grid\">\n            <div class=\"upgrade-card\" data-upgrade-type=\"energy\">\n                <div class=\"upgrade-icon\">⚡</div>\n                <div class=\"upgrade-name\">Energy Generation</div>\n                <div class=\"upgrade-level\">Level: ${energyLevel}</div>\n                <div class=\"upgrade-rate\">Rate: +${energyRate.toFixed(1)}/s</div>\n                <div class=\"upgrade-cost\">\n                    Cost: ⚡ ${energyCost.energy} 🔧 ${energyCost.metals}\n                </div>\n                <button class=\"upgrade-btn\" id=\"upgrade-energy\">Upgrade</button>\n            </div>\n            <div class=\"upgrade-card\" data-upgrade-type=\"metals\">\n                <div class=\"upgrade-icon\">🔧</div>\n                <div class=\"upgrade-name\">Metal Generation</div>\n                <div class=\"upgrade-level\">Level: ${metalsLevel}</div>\n                <div class=\"upgrade-rate\">Rate: +${metalsRate.toFixed(1)}/s</div>\n                <div class=\"upgrade-cost\">\n                    Cost: ⚡ ${metalsCost.energy} 🔧 ${metalsCost.metals}\n                </div>\n                <button class=\"upgrade-btn\" id=\"upgrade-metals\">Upgrade</button>\n            </div>\n            <div class=\"upgrade-card\" data-upgrade-type=\"food\">\n                <div class=\"upgrade-icon\">🍎</div>\n                <div class=\"upgrade-name\">Food Generation</div>\n                <div class=\"upgrade-level\">Level: ${foodLevel}</div>\n                <div class=\"upgrade-rate\">Rate: +${foodRate.toFixed(1)}/s</div>\n                <div class=\"upgrade-cost\">\n                    Cost: ⚡ ${foodCost.energy} 🔧 ${foodCost.metals} 🍎 ${foodCost.food}\n                </div>\n                <button class=\"upgrade-btn\" id=\"upgrade-food\">Upgrade</button>\n            </div>\n        </div>\n    `;

    return container;
}

function createGameControls() {
    const container = document.createElement('div');
    container.className = 'game-controls';
    container.innerHTML = `
        <h3>Game Controls</h3>
        <div class="controls-grid">
            <button id="start-game" class="control-btn primary">${gameState.isRunning ? 'Pause Game' : 'Start Game'}</button>
            <button id="collect-resources" class="control-btn">Collect Resources</button>
            <button id="save-game" class="control-btn">Save Game</button>
            <button id="load-game" class="control-btn">Load Game</button>
        </div>
        <div class="game-info">
            <p>Game Tick: <span id="game-tick">0</span></p>
            <p>Fleet Size: <span id="fleet-size">0</span></p>
        </div>
    `;
    return container;
}

function updateResourceDisplay() {
    const energyValue = document.getElementById('energy-value');
    const metalsValue = document.getElementById('metals-value');
    const foodValue = document.getElementById('food-value');

    if (energyValue) energyValue.textContent = gameState.resources.energy;
    if (metalsValue) metalsValue.textContent = gameState.resources.metals;
    if (foodValue) foodValue.textContent = gameState.resources.food;

    updateShipButtons();
}

function updateShipButtons() {
    const scoutBtn = document.getElementById('construct-scout');
    const battleshipBtn = document.getElementById('construct-battleship');
    const minerBtn = document.getElementById('construct-miner');
    const carrierBtn = document.getElementById('construct-carrier');

    if (!scoutBtn || !battleshipBtn || !minerBtn || !carrierBtn) return;

    // Scout button
    if (gameState.resources.energy >= 10 && gameState.resources.metals >= 5) {
        scoutBtn.disabled = false;
        scoutBtn.title = 'Construct a Scout Ship';
    } else {
        scoutBtn.disabled = true;
        scoutBtn.title = 'Not enough resources';
    }

    // Battleship button
    if (gameState.resources.energy >= 50 && gameState.resources.metals >= 20) {
        battleshipBtn.disabled = false;
        battleshipBtn.title = 'Construct a Battleship';
    } else {
        battleshipBtn.disabled = true;
        battleshipBtn.title = 'Not enough resources';
    }

    // Miner button
    if (gameState.resources.energy >= 25 && 
        gameState.resources.metals >= 15 && 
        gameState.resources.food >= 10) {
        minerBtn.disabled = false;
        minerBtn.title = 'Construct a Miner Ship';
    } else {
        minerBtn.disabled = true;
        minerBtn.title = 'Not enough resources';
    }

    // Carrier button
    if (gameState.resources.energy >= 75 && 
        gameState.resources.metals >= 40 && 
        gameState.resources.food >= 20) {
        carrierBtn.disabled = false;
        carrierBtn.title = 'Construct a Carrier Ship';
    } else {
        carrierBtn.disabled = true;
        carrierBtn.title = 'Not enough resources';
    }
}

function updateShipsList() {
    const fleetGrid = document.getElementById('fleet-grid');
    if (!fleetGrid) return;

    if (gameState.ships.length === 0) {
        fleetGrid.innerHTML = '<p class="empty-fleet">No ships built yet</p>';
    } else {
        fleetGrid.innerHTML = gameState.ships.map(ship => {
            // Determine icon based on ship type
            let icon = '🚀';
            if (ship.type === 'battleship') icon = '🛸';
            if (ship.type === 'miner') icon = '⛏️';
            if (ship.type === 'carrier') icon = '📦';

            // Create health bar
            const healthPercent = (ship.health / ship.maxHealth) * 100;
            let healthColor = healthPercent > 60 ? '#00ff88' : healthPercent > 30 ? '#ff9800' : '#f44336';

            // Add type-specific details
            let specialInfo = '';
            if (ship.type === 'miner') {
                specialInfo = `<div class=\"ship-stats\">Mining Rate: ${ship.miningRate}</div>`;
            } else if (ship.type === 'carrier') {
                const totalStored = Object.values(ship.storage).reduce((sum, val) => sum + val, 0);
                specialInfo = `
                    <div class=\"ship-stats\">
                        Capacity: ${totalStored}/${ship.capacity}
                    </div>
                    <div class=\"ship-storage\">
                        Energy: ${ship.storage.energy}, Metals: ${ship.storage.metals}, Food: ${ship.storage.food}
                    </div>`;
            } else if (ship.type === 'battleship') {
                specialInfo = `<div class=\"ship-stats\">Attack: ${ship.attackPower}, Defense: ${ship.defensePower}</div>`;
            } else if (ship.type === 'scout') {
                specialInfo = `<div class=\"ship-stats\">Speed: ${ship.speed}</div>`;
            }

            return `\n            <div class=\"ship-card ${ship.type}\">\n                <div class=\"ship-icon\">${icon}</div>\n                <div class=\"ship-info\">\n                    <div class=\"ship-type\">${ship.type.charAt(0).toUpperCase() + ship.type.slice(1)}</div>\n                    <div class=\"ship-id\">ID: ${ship.id}</div>\n                    <div class=\"ship-health-bar\">\n                        <div class=\"health-fill\" style=\"width: ${healthPercent}%; background-color: ${healthColor}\"></div>\n                    </div>\n                    <div class=\"ship-health-text\">Health: ${ship.health}/${ship.maxHealth}</div>\n                    ${specialInfo}
                </div>
            </div>`;
       }`).join('');
    }

    const fleetSize = document.getElementById('fleet-size');
    if (fleetSize) fleetSize.textContent = gameState.ships.length;
}

function updateGameInfo() {
    const gameTick = document.getElementById('game-tick');
    if (gameTick) gameTick.textContent = gameState.gameTick;
}

function initializeGame() {
    // Initialize player
    gameState.player = new Player(1, 'Player 1');
    // Set initial resources from game state
    for (const resource in gameState.resources) {
        gameState.player.resources[resource] = gameState.resources[resource];
    }

    // Create initial UI
    const gameUI = document.getElementById('game-ui');
    if (!gameUI) return;

    gameUI.innerHTML = '';

    // Add game header
    const header = document.createElement('div');
    header.className = 'game-header';
    header.innerHTML = '<h2>🌌 Space Incremental Game 🌌</h2>';
    gameUI.appendChild(header);

    // Add game sections
    gameUI.appendChild(createResourceDisplay());
    gameUI.appendChild(createShipConstructionPanel());
    gameUI.appendChild(createShipsList());
    gameUI.appendChild(createUpgradesPanel());
    gameUI.appendChild(createGameControls());

    // Set up event listeners
    setupEventListeners();

    // Initial UI update
    updateResourceDisplay();
    updateShipsList();
    updateGameInfo();

    showMessage('Welcome to Space Incremental Game! Build your fleet and expand your empire!', 'info');
}

function setupEventListeners() {
    // Ship construction buttons
    const scoutBtn = document.getElementById('construct-scout');
    const battleshipBtn = document.getElementById('construct-battleship');
    const minerBtn = document.getElementById('construct-miner');
    const carrierBtn = document.getElementById('construct-carrier');

    if (scoutBtn) {
        scoutBtn.addEventListener('click', () => {
            constructShipForPlayer('scout');
        });
    }

    if (battleshipBtn) {
        battleshipBtn.addEventListener('click', () => {
            constructShipForPlayer('battleship');
        });
    }

    if (minerBtn) {
        minerBtn.addEventListener('click', () => {
            constructShipForPlayer('miner');
        });
    }

    if (carrierBtn) {
        carrierBtn.addEventListener('click', () => {
            constructShipForPlayer('carrier');
        });
    }

    // Game control buttons
    const startBtn = document.getElementById('start-game');
    const collectBtn = document.getElementById('collect-resources');
    const saveBtn = document.getElementById('save-game');
    const loadBtn = document.getElementById('load-game');

    // Upgrade buttons
    const upgradeEnergyBtn = document.getElementById('upgrade-energy');
    const upgradeMetalsBtn = document.getElementById('upgrade-metals');
    const upgradeFoodBtn = document.getElementById('upgrade-food');

    if (startBtn) startBtn.addEventListener('click', toggleGame);
    if (collectBtn) collectBtn.addEventListener('click', collectResourcesManual);
    if (saveBtn) saveBtn.addEventListener('click', saveGame);
    if (loadBtn) loadBtn.addEventListener('click', loadGame);

    // Upgrade button event listeners
    if (upgradeEnergyBtn) {
        upgradeEnergyBtn.addEventListener('click', () => {
            purchaseUpgrade('energy');
        });
    }

    if (upgradeMetalsBtn) {
        upgradeMetalsBtn.addEventListener('click', () => {
            purchaseUpgrade('metals');
        });
    }

    if (upgradeFoodBtn) {
        upgradeFoodBtn.addEventListener('click', () => {
            purchaseUpgrade('food');
        });
    }
}

function constructShipForPlayer(shipType) {
    try {
        const shipId = gameState.ships.length + 1;
        const ship = constructShip(gameState.player, shipId, shipType);
        gameState.ships.push(ship);

        // Update UI
        updateResourceDisplay();
        updateShipsList();

        // Show success message
        showMessage(`${shipType.charAt(0).toUpperCase() + shipType.slice(1)} constructed successfully!`, 'success');
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

function toggleGame() {
    gameState.isRunning = !gameState.isRunning;
    const btn = document.getElementById('start-game');
    if (btn) {
        btn.textContent = gameState.isRunning ? 'Pause Game' : 'Start Game';
    }

    if (gameState.isRunning) {
        startGameLoop();
        showMessage('Game started!', 'success');
    } else {
        showMessage('Game paused', 'info');
    }
}

function startGameLoop() {
    if (!gameState.isRunning) return;

    // Auto-collect resources every tick based on player's generation rates
    if (gameState.player) {
        gameState.resources.energy += gameState.player.generationRates.energy;
        gameState.resources.metals += gameState.player.generationRates.metals;
        gameState.resources.food += gameState.player.generationRates.food;
        
        // Update player resources
        gameState.player.resources = { ...gameState.resources };
    }

    gameState.gameTick++;

    // Update UI
    updateResourceDisplay();
    updateGameInfo();

    // Continue game loop
    setTimeout(() => startGameLoop(), 1000);
}

function collectResourcesManual() {
    gameState.resources.energy += 20;
    gameState.resources.metals += 10;
    gameState.resources.food += 5;
    gameState.player.resources = { ...gameState.resources };

    updateResourceDisplay();
    showMessage('Resources collected!', 'success');
}

function saveGame() {
    const saveData = {
        resources: gameState.resources,
        ships: gameState.ships,
        gameTick: gameState.gameTick,
        // Save player upgrade levels
        upgrades: gameState.player ? gameState.player.upgrades : { energy: 0, metals: 0, food: 0 }
    };
    localStorage.setItem('spaceIncrementalGameSave', JSON.stringify(saveData));
    showMessage('Game saved!', 'success');
}

function loadGame() {
    const saveData = localStorage.getItem('spaceIncrementalGameSave');
    if (saveData) {
        const data = JSON.parse(saveData);
        gameState.resources = data.resources;
        gameState.ships = data.ships;
        gameState.gameTick = data.gameTick;
        
        // Restore player upgrades if available
        if (data.upgrades && gameState.player) {
            // First, reset upgrades to zero
            gameState.player.upgrades = { energy: 0, metals: 0, food: 0 };
            gameState.player.generationRates = { energy: 5, metals: 2, food: 1 };
            
            // Apply each upgrade level
            for (const resource in data.upgrades) {
                const level = data.upgrades[resource];
                for (let i = 0; i < level; i++) {
                    gameState.player.generationRates[resource] *= 1.5;
                    gameState.player.upgrades[resource]++;
                }
            }
        }
        
        // Update player resources
        gameState.player.resources = { ...gameState.resources };

        // Update all UI components
        updateResourceDisplay();
        updateShipsList();
        updateGameInfo();

        showMessage('Game loaded!', 'success');
    } else {
        showMessage('No save game found', 'error');
    }
}

function purchaseUpgrade(resourceType) {
    try {
        const result = gameState.player.purchaseUpgrade(resourceType);

        // Update resource display
        updateResourceDisplay();

        // Show success message
        showMessage(`Successfully upgraded ${result.resourceType} generation!\nNew rate: ${result.newRate.toFixed(1)}/s (Level ${result.newLevel})`, 'success');

        // Update upgrades panel
        updateUpgradesPanel();

    } catch (error) {
        showMessage(error.message, 'error');
    }
}

function updateUpgradesPanel() {
    const upgradesPanel = document.querySelector('.upgrades-panel');
    if (!upgradesPanel) return;

    // Recreate the upgrades panel
    const newPanel = createUpgradesPanel();
    upgradesPanel.replaceWith(newPanel);

    // Reattach event listeners
    setupEventListeners();
}

function showMessage(message, type = 'info') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;

    // Add to top of game UI
    const gameUI = document.getElementById('game-ui');
    if (gameUI) {
        gameUI.insertBefore(messageDiv, gameUI.firstChild);

        // Remove after 3 seconds
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.parentNode.removeChild(messageDiv);
            }
        }, 3000);
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeGame);

console.log('Space Incremental Game initialized');
