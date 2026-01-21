const assert = require('assert');

// Mock DOM environment for testing
const mockDocument = {
  createElement: (tag) => ({
    tagName: tag.toUpperCase(),
    className: '',
    innerHTML: '',
    textContent: '',
    dataset: {},
    disabled: false,
    appendChild: () => {},
    querySelector: () => null,
    querySelectorAll: () => []
  }),
  querySelector: () => null,
  querySelectorAll: () => [],
  getElementById: () => ({ innerHTML: '' })
};

// Mock global objects
global.document = mockDocument;

// Mock the game logic for UI testing
const mockGameLogic = {
  Player: class {
    constructor(id, name) {
      this.id = id;
      this.name = name;
      this.resources = { energy: 100, metals: 50, food: 25 };
    }
  },
  Ship: class {
    constructor(id, type, owner) {
      this.id = id;
      this.type = type;
      this.owner = owner;
      this.health = 100;
    }
  },
  collectResources: (player, type, amount) => {
    player.resources[type] += amount;
  },
  constructShip: (player, shipId, shipType) => {
    return new mockGameLogic.Ship(shipId, shipType, player.id);
  }
};

// UI Component Functions
function createResourceDisplay(player) {
  if (!player) {
    throw new Error('Player is required');
  }
  if (!player.resources) {
    throw new Error('Player resources are required');
  }

  const resources = ['energy', 'metals', 'food'];
  const resourceData = [];
  
  resources.forEach(resource => {
    if (!(resource in player.resources)) {
      throw new Error(`Resource ${resource} not found`);
    }
    
    resourceData.push({
      type: resource,
      name: resource.charAt(0).toUpperCase() + resource.slice(1),
      value: player.resources[resource]
    });
  });
  
  return {
    type: 'resource-display',
    resources: resourceData
  };
}

function createShipConstructionPanel(player) {
  if (!player) {
    throw new Error('Player is required');
  }
  if (!player.resources) {
    throw new Error('Player resources are required');
  }

  const shipTypes = [
    { type: 'scout', cost: { energy: 10, metals: 5 } },
    { type: 'battleship', cost: { energy: 50, metals: 20 } }
  ];
  
  const ships = shipTypes.map(ship => {
    const canAfford = player.resources.energy >= ship.cost.energy && 
                     player.resources.metals >= ship.cost.metals;
    
    return {
      type: ship.type,
      cost: ship.cost,
      canConstruct: canAfford,
      disabled: !canAfford
    };
  });
  
  return {
    type: 'ship-construction',
    ships: ships
  };
}

function createGameHeader(player) {
  if (!player) {
    throw new Error('Player is required');
  }
  
  return {
    type: 'game-header',
    playerName: player.name,
    playerId: player.id
  };
}

function updateResourceDisplay(player, resourceDisplay) {
  if (!player || !resourceDisplay) {
    throw new Error('Player and resource display are required');
  }
  
  const resources = ['energy', 'metals', 'food'];
  resources.forEach((resource, index) => {
    if (resourceDisplay.resources[index]) {
      resourceDisplay.resources[index].value = player.resources[resource];
    }
  });
  
  return resourceDisplay;
}

describe('UI Components', () => {
  let player;
  
  beforeEach(() => {
    player = new mockGameLogic.Player(1, 'Test Player');
  });
  
  describe('Resource Display', () => {
    it('should create a resource display with all resource types', () => {
      const resourceDisplay = createResourceDisplay(player);
      
      assert.strictEqual(resourceDisplay.type, 'resource-display');
      assert.strictEqual(resourceDisplay.resources.length, 3, 'Should display 3 resource types');
      
      const resourceTypes = resourceDisplay.resources.map(r => r.type);
      assert.ok(resourceTypes.includes('energy'), 'Should include energy resource');
      assert.ok(resourceTypes.includes('metals'), 'Should include metals resource');
      assert.ok(resourceTypes.includes('food'), 'Should include food resource');
    });
    
    it('should display correct resource values', () => {
      const resourceDisplay = createResourceDisplay(player);
      
      const energyResource = resourceDisplay.resources.find(r => r.type === 'energy');
      const metalsResource = resourceDisplay.resources.find(r => r.type === 'metals');
      const foodResource = resourceDisplay.resources.find(r => r.type === 'food');
      
      assert.strictEqual(energyResource.value, 100);
      assert.strictEqual(metalsResource.value, 50);
      assert.strictEqual(foodResource.value, 25);
    });
    
    it('should update resource values when player resources change', () => {
      const resourceDisplay = createResourceDisplay(player);
      
      // Change player resources
      player.resources.energy = 150;
      player.resources.metals = 75;
      player.resources.food = 40;
      
      const updatedDisplay = updateResourceDisplay(player, resourceDisplay);
      
      const energyResource = updatedDisplay.resources.find(r => r.type === 'energy');
      const metalsResource = updatedDisplay.resources.find(r => r.type === 'metals');
      const foodResource = updatedDisplay.resources.find(r => r.type === 'food');
      
      assert.strictEqual(energyResource.value, 150);
      assert.strictEqual(metalsResource.value, 75);
      assert.strictEqual(foodResource.value, 40);
    });
  });
  
  describe('Ship Construction Panel', () => {
    it('should create buttons for all ship types', () => {
      const shipPanel = createShipConstructionPanel(player);
      
      assert.strictEqual(shipPanel.type, 'ship-construction');
      assert.strictEqual(shipPanel.ships.length, 2, 'Should have 2 ship types');
      
      const shipTypes = shipPanel.ships.map(s => s.type);
      assert.ok(shipTypes.includes('scout'), 'Should include scout ship');
      assert.ok(shipTypes.includes('battleship'), 'Should include battleship ship');
    });
    
    it('should display ship costs correctly', () => {
      const shipPanel = createShipConstructionPanel(player);
      
      const scoutShip = shipPanel.ships.find(s => s.type === 'scout');
      const battleshipShip = shipPanel.ships.find(s => s.type === 'battleship');
      
      assert.strictEqual(scoutShip.cost.energy, 10);
      assert.strictEqual(scoutShip.cost.metals, 5);
      assert.strictEqual(battleshipShip.cost.energy, 50);
      assert.strictEqual(battleshipShip.cost.metals, 20);
    });
    
    it('should disable ship buttons when player cannot afford', () => {
      // Create a player with insufficient resources
      const poorPlayer = new mockGameLogic.Player(2, 'Poor Player');
      poorPlayer.resources = { energy: 5, metals: 2, food: 10 };
      
      const shipPanel = createShipConstructionPanel(poorPlayer);
      
      shipPanel.ships.forEach(ship => {
        assert.strictEqual(ship.disabled, true, `All ship buttons should be disabled for poor player (${ship.type})`);
        assert.strictEqual(ship.canConstruct, false, `Player should not be able to construct ${ship.type}`);
      });
    });
    
    it('should enable ship buttons when player can afford', () => {
      const shipPanel = createShipConstructionPanel(player);
      
      const scoutShip = shipPanel.ships.find(s => s.type === 'scout');
      const battleshipShip = shipPanel.ships.find(s => s.type === 'battleship');
      
      assert.strictEqual(scoutShip.disabled, false, 'Scout button should be enabled');
      assert.strictEqual(scoutShip.canConstruct, true, 'Player should be able to construct scout');
      assert.strictEqual(battleshipShip.disabled, false, 'Battleship button should be enabled');
      assert.strictEqual(battleshipShip.canConstruct, true, 'Player should be able to construct battleship');
    });
  });
  
  describe('Game Header', () => {
    it('should display player name and ID', () => {
      const header = createGameHeader(player);
      
      assert.strictEqual(header.type, 'game-header');
      assert.strictEqual(header.playerName, 'Test Player');
      assert.strictEqual(header.playerId, 1);
    });
  });
  
  describe('Complete UI Integration', () => {
    it('should render complete game UI data structure', () => {
      const header = createGameHeader(player);
      const resourceDisplay = createResourceDisplay(player);
      const shipPanel = createShipConstructionPanel(player);
      
      // Check that all components have correct types
      assert.strictEqual(header.type, 'game-header');
      assert.strictEqual(resourceDisplay.type, 'resource-display');
      assert.strictEqual(shipPanel.type, 'ship-construction');
      
      // Check component data integrity
      assert.strictEqual(resourceDisplay.resources.length, 3);
      assert.strictEqual(shipPanel.ships.length, 2);
    });
    
    it('should handle UI updates when game state changes', () => {
      const resourceDisplay = createResourceDisplay(player);
      const shipPanel = createShipConstructionPanel(player);
      
      // Initially all ships should be constructible
      const scoutShip = shipPanel.ships.find(s => s.type === 'scout');
      assert.strictEqual(scoutShip.canConstruct, true);
      
      // Reduce player resources below scout cost
      player.resources.energy = 5;
      player.resources.metals = 2;
      
      // Recreate ship panel to test state update
      const newShipPanel = createShipConstructionPanel(player);
      const newScoutShip = newShipPanel.ships.find(s => s.type === 'scout');
      
      assert.strictEqual(newScoutShip.canConstruct, false, 'Ship should not be constructible after resource change');
      assert.strictEqual(newScoutShip.disabled, true, 'Ship button should be disabled after resource change');
    });
  });
  
  describe('Error Handling', () => {
    it('should handle missing player gracefully', () => {
      assert.throws(() => createResourceDisplay(null), /Player is required/, 'Should throw error for null player');
      assert.throws(() => createShipConstructionPanel(null), /Player is required/, 'Should throw error for null player');
      assert.throws(() => createGameHeader(null), /Player is required/, 'Should throw error for null player');
    });
    
    it('should handle invalid resource data', () => {
      const invalidPlayer = new mockGameLogic.Player(3, 'Invalid Player');
      invalidPlayer.resources = null;
      
      assert.throws(() => createResourceDisplay(invalidPlayer), /Player resources are required/, 'Should throw error for null resources');
      assert.throws(() => createShipConstructionPanel(invalidPlayer), /Player resources are required/, 'Should throw error for null resources');
    });
    
    it('should handle missing resource types', () => {
      const incompletePlayer = new mockGameLogic.Player(4, 'Incomplete Player');
      incompletePlayer.resources = { energy: 100, metals: 50 }; // Missing food
      
      assert.throws(() => createResourceDisplay(incompletePlayer), /Resource food not found/, 'Should throw error for missing resource');
    });
  });
});