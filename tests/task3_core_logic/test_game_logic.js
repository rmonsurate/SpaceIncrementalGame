const assert = require('assert');
const { Player, Ship, collectResources, constructShip, resolveCombat } = require('../../js/game_logic');

describe('Player', () => {
  let player;

  beforeEach(() => {
    player = new Player(1, 'Test Player');
  });

  describe('collectResources', () => {
    it('should add resources to the player', () => {
      player.collectResources('energy', 10);
      assert.strictEqual(player.resources.energy, 10);
    });

    it('should throw an error for invalid resource type', () => {
      assert.throws(() => player.collectResources('gold', 10), Error);
    });
  });

  describe('spendResources', () => {
    it('should subtract resources from the player', () => {
      player.resources.energy = 20;
      player.spendResources('energy', 10);
      assert.strictEqual(player.resources.energy, 10);
    });

    it('should throw an error if not enough resources', () => {
      player.resources.energy = 5;
      assert.throws(() => player.spendResources('energy', 10), Error);
    });

    it('should throw an error for invalid resource type', () => {
      assert.throws(() => player.spendResources('gold', 10), Error);
    });
  });
});

describe('Ship', () => {
  let ship;

  beforeEach(() => {
    ship = new Ship(1, 'scout', 1);
  });

  describe('takeDamage', () => {
    it('should reduce health and return false if not destroyed', () => {
      const isDestroyed = ship.takeDamage(30);
      assert.strictEqual(ship.health, 70);
      assert.strictEqual(isDestroyed, false);
    });

    it('should return true if destroyed', () => {
      const isDestroyed = ship.takeDamage(100);
      assert.strictEqual(isDestroyed, true);
    });
  });
});

describe('collectResources', () => {
  it('should add resources to the player', () => {
    const player = new Player(1, 'Test Player');
    collectResources(player, 'energy', 10);
    assert.strictEqual(player.resources.energy, 10);
  });
});

describe('constructShip', () => {
  it('should construct a scout ship and deduct resources', () => {
    const player = new Player(1, 'Test Player');
    player.resources.energy = 50;
    player.resources.metals = 10;

    const ship = constructShip(player, 1, 'scout');

    assert.strictEqual(ship.type, 'scout');
    assert.strictEqual(ship.owner, 1);
    assert.strictEqual(player.resources.energy, 40);
    assert.strictEqual(player.resources.metals, 5);
  });

  it('should construct a battleship and deduct resources', () => {
    const player = new Player(1, 'Test Player');
    player.resources.energy = 100;
    player.resources.metals = 50;

    const ship = constructShip(player, 1, 'battleship');

    assert.strictEqual(ship.type, 'battleship');
    assert.strictEqual(ship.owner, 1);
    assert.strictEqual(player.resources.energy, 50);
    assert.strictEqual(player.resources.metals, 30);
  });

  it('should throw an error for invalid ship type', () => {
    const player = new Player(1, 'Test Player');
    assert.throws(() => constructShip(player, 1, 'destroyer'), Error);
  });
});

describe('resolveCombat', () => {
  it('should resolve combat between two scouts', () => {
    const attacker = new Ship(1, 'scout', 1);
    const defender = new Ship(2, 'scout', 2);

    const isDefenderDestroyed = resolveCombat(attacker, defender);

    assert.strictEqual(defender.health, 95);
    assert.strictEqual(isDefenderDestroyed, false);
  });

  it('should resolve combat where defender is destroyed', () => {
    const attacker = new Ship(1, 'battleship', 1);
    const defender = new Ship(2, 'scout', 2);

    const isDefenderDestroyed = resolveCombat(attacker, defender);

    assert.strictEqual(isDefenderDestroyed, true);
  });
});