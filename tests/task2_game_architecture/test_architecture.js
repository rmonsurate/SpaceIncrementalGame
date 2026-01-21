const assert = require('assert');
const fs = require('fs');
const path = require('path');

describe('Game Architecture Design', () => {
    it('should have a defined game architecture document', () => {
        const projectRoot = '/Users/ryanmonsurate/Projects/SpaceIncrementalGame';
        const architectureDocPath = path.join(projectRoot, 'docs', 'game_architecture.md');
        
        assert.ok(fs.existsSync(architectureDocPath));
        
        const architectureDoc = fs.readFileSync(architectureDocPath, 'utf8');
        assert.ok(architectureDoc.includes('Resources'));
        assert.ok(architectureDoc.includes('Exploration'));
        assert.ok(architectureDoc.includes('Expansion'));
        assert.ok(architectureDoc.includes('Combat'));
    });
});
