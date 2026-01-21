// Game Logic Module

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
    
    // Resource generation rates (per tick)
    this.generationRates = {
      energy: 5,
      metals: 2,
      food: 1
    };
    
    // Upgrade levels for resource generation
    this.upgrades = {
      energy: 0,
      metals: 0,
      food: 0
    };
    
    // Upgrade costs (increases with each level)
    this.upgradeCosts = {
      energy: { energy: 50, metals: 25 },
      metals: { energy: 30, metals: 50 },
      food: { energy: 20, metals: 15, food: 30 }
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
  
  // Purchase upgrade for resource generation
  purchaseUpgrade(resourceType) {
    if (!(resourceType in this.upgrades)) {
      throw new Error(`Invalid upgrade type: ${resourceType}`);
    }
    
    // Get current upgrade level
    const level = this.upgrades[resourceType];
    
    // Calculate cost (increases with level)
    const baseCost = this.upgradeCosts[resourceType];
    const costMultiplier = Math.pow(1.5, level); // Cost increases by 50% per level
    
    const cost = {};
    for (const resource in baseCost) {
      cost[resource] = Math.ceil(baseCost[resource] * costMultiplier);
    }
    
    // Check if player has enough resources
    for (const resource in cost) {
      if (this.resources[resource] < cost[resource]) {
        throw new Error(`Not enough ${resource} to purchase ${resourceType} upgrade`);
      }
    }
    
    // Deduct resources
    for (const resource in cost) {
      this.spendResources(resource, cost[resource]);
    }
    
    // Increase generation rate (by 50% per upgrade)
    this.generationRates[resourceType] *= 1.5;
    
    // Increment upgrade level
    this.upgrades[resourceType]++;
    
    return {
      success: true,
      resourceType: resourceType,
      newRate: this.generationRates[resourceType],
      newLevel: this.upgrades[resourceType],
      cost: cost
    };
  }
  
  // Get current upgrade cost for a resource type
  getUpgradeCost(resourceType) {
    if (!(resourceType in this.upgrades)) {
      throw new Error(`Invalid upgrade type: ${resourceType}`);
    }
    
    const level = this.upgrades[resourceType];
    const baseCost = this.upgradeCosts[resourceType];
    const costMultiplier = Math.pow(1.5, level);
    
    const cost = {};
    for (const resource in baseCost) {
      cost[resource] = Math.ceil(baseCost[resource] * costMultiplier);
    }
    
    return cost;
  }
}

// Ship object
class Ship {
  constructor(id, type, owner) {
    this.id = id;
    this.type = type;
    this.owner = owner;
    
    // Base attributes
    this.health = 100;
    this.maxHealth = 100;
    
    // Set attributes based on ship type
    switch(type) {
      case 'miner':
        this.health = 80;
        this.maxHealth = 80;
        this.miningRate = 3;
        break;
      case 'carrier':
        this.health = 120;
        this.maxHealth = 120;
        this.capacity = 500;
        this.storage = { energy: 0, metals: 0, food: 0 };
        break;
      case 'scout':
        this.health = 70;
        this.maxHealth = 70;
        this.speed = 2;
        break;
      case 'battleship':
        this.health = 150;
        this.maxHealth = 150;
        this.attackPower = 60;
        this.defensePower = 30;
        break;
    }
  }

  takeDamage(amount) {
    this.health -= amount;
    if (this.health <= 0) {
      return true; // Ship is destroyed
    }
    return false;
  }
  
  // Special ability for miner ships
  mineResources() {
    if (this.type !== 'miner') {
      throw new Error('Only miner ships can mine resources');
    }
    return {
      energy: Math.floor(this.miningRate * 1.5),
      metals: this.miningRate,
      food: Math.floor(this.miningRate * 0.5)
    };
  }
  
  // Special ability for carrier ships
  transferResources(target, resourceType, amount) {
    if (this.type !== 'carrier') {
      throw new Error('Only carrier ships can transfer resources');
    }
    
    if (!(resourceType in this.storage)) {
      throw new Error(`Invalid resource type: ${resourceType}`);
    }
    
    if (this.storage[resourceType] < amount) {
      throw new Error(`Not enough ${resourceType} in carrier storage`);
    }
    
    // Transfer resources to target
    if (target.type === 'player') {
      target.resources[resourceType] += amount;
    } else if (target.type === 'carrier') {
      target.storage[resourceType] += amount;
    }
    
    this.storage[resourceType] -= amount;
    return amount;
  }
  
  // Add resources to carrier storage
  addToStorage(resourceType, amount) {
    if (this.type !== 'carrier') {
      throw new Error('Only carrier ships can store resources');
    }
    
    if (!(resourceType in this.storage)) {
      throw new Error(`Invalid resource type: ${resourceType}`);
    }
    
    this.storage[resourceType] += amount;
    
    // Ensure storage doesn't exceed capacity (distributed across resource types)
    const totalStored = Object.values(this.storage).reduce((sum, val) => sum + val, 0);
    if (totalStored > this.capacity) {
      // Calculate overflow and reduce proportionally
      const overflow = totalStored - this.capacity;
      for (const resource in this.storage) {
        this.storage[resource] = Math.max(0, this.storage[resource] - (overflow * (this.storage[resource] / totalStored)));
      }
    }
  }

// Game logic functions
function collectResources(player, type, amount) {
  player.collectResources(type, amount);
}

function constructShip(player, shipId, shipType) {
  const cost = {
    scout: { energy: 10, metals: 5 },
    battleship: { energy: 50, metals: 20 },
    miner: { energy: 25, metals: 15, food: 10 },
    carrier: { energy: 75, metals: 40, food: 20 }
  }[shipType];

  if (!cost) {
    throw new Error(`Invalid ship type: ${shipType}`);
  }

  // Check and spend resources for the selected ship type
  for (const resource in cost) {
    if (player.resources[resource] < cost[resource]) {
      throw new Error(`Not enough ${resource} to construct ${shipType}`);
    }
    player.spendResources(resource, cost[resource]);
  }

  return new Ship(shipId, shipType, player.id);
}

function resolveCombat(attacker, defender) {
  // Combat resolution using ship-specific attributes if available
  const attackPower = attacker.attackPower !== undefined ? attacker.attackPower : 
                    (attacker.type === 'scout' ? 15 : 50);
  const defensePower = defender.defensePower !== undefined ? defender.defensePower : 
                     (defender.type === 'scout' ? 3 : 25);

  // Calculate base damage
  const damage = Math.max(0, attackPower - defensePower);
  
  // Apply special combat rules
  let finalDamage = damage;
  
  // Battleships are devastating against scouts
  if (attacker.type === 'battleship' && defender.type === 'scout') {
    finalDamage = 100; // One-shot kill
  }
  
  // Scouts have a chance to evade some damage from non-scout ships
  if (defender.type === 'scout' && attacker.type !== 'scout') {
    const evadeChance = 0.3; // 30% chance to evade
    if (Math.random() < evadeChance) {
      finalDamage = Math.max(1, Math.floor(damage * 0.25)); // Reduce damage significantly if evaded
    }
  }
  
  return defender.takeDamage(finalDamage);
}

module.exports = {
  Player,
  Ship,
  collectResources,
  constructShip,
  resolveCombat
};