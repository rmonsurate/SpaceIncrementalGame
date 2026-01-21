const assert = require('assert');
const fs = require('fs');
const path = require('path');

describe('Project Structure Setup', () => {
    it('should have the correct project structure', () => {
        const projectRoot = '/Users/ryanmonsurate/Projects/SpaceIncrementalGame';
        
        // Check if essential directories exist
        assert.ok(fs.existsSync(path.join(projectRoot, 'src')));
        assert.ok(fs.existsSync(path.join(projectRoot, 'css')));
        assert.ok(fs.existsSync(path.join(projectRoot, 'js')));
        assert.ok(fs.existsSync(path.join(projectRoot, 'tests')));
        
        // Check if essential files exist
        assert.ok(fs.existsSync(path.join(projectRoot, 'index.html')));
        assert.ok(fs.existsSync(path.join(projectRoot, 'css', 'styles.css')));
        assert.ok(fs.existsSync(path.join(projectRoot, 'js', 'main.js')));
    });
});
