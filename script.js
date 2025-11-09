// Web3-themed tile values and labels
const TILE_VALUES = {
    2: { label: 'Block', emoji: '▦' },
    4: { label: 'Token', emoji: '🪙' },
    8: { label: 'Wallet', emoji: '💼' },
    16: { label: 'Contract', emoji: '📜' },
    32: { label: 'NFT', emoji: '🖼️' },
    64: { label: 'DAO', emoji: '🏛️' },
    128: { label: 'Consensus', emoji: '🤝' },
    256: { label: 'Protocol', emoji: '🔐' },
    512: { label: 'Network', emoji: '🌐' },
    1024: { label: 'Ecosystem', emoji: '🌍' },
    2048: { label: 'Blockchain', emoji: '⛓️' },
    4096: { label: 'Metaverse', emoji: '🌌' },
    8192: { label: 'Web3', emoji: '🚀' },
    16384: { label: 'Decentralization', emoji: '🔄' },
    32768: { label: 'Symbiosis', emoji: '🔗' }
};

class Game2048 {
    constructor() {
        this.grid = [];
        this.size = 4;
        this.score = 0;
        this.bestScore = localStorage.getItem('bestScore') || 0;
        this.won = false;
        this.over = false;
        
        this.gridContainer = document.getElementById('grid-container');
        this.scoreElement = document.getElementById('score');
        this.bestScoreElement = document.getElementById('best-score');
        this.gameMessage = document.getElementById('game-message');
        this.tryAgainBtn = document.getElementById('try-again');
        this.newGameBtn = document.getElementById('new-game');
        
        this.init();
        this.setupEventListeners();
    }
    
    init() {
        // Create grid cells
        this.gridContainer.innerHTML = '';
        for (let i = 0; i < this.size * this.size; i++) {
            const cell = document.createElement('div');
            cell.className = 'grid-cell';
            this.gridContainer.appendChild(cell);
        }
        
        // Initialize grid
        this.grid = Array(this.size).fill(null).map(() => Array(this.size).fill(0));
        this.score = 0;
        this.won = false;
        this.over = false;
        this.updateScore();
        this.updateBestScore();
        this.hideMessage();
        
        // Add two initial tiles
        this.addRandomTile();
        this.addRandomTile();
        this.updateDisplay();
    }
    
    setupEventListeners() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            if (this.over) return;
            
            let moved = false;
            switch(e.key) {
                case 'ArrowUp':
                    e.preventDefault();
                    moved = this.move('up');
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    moved = this.move('down');
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    moved = this.move('left');
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    moved = this.move('right');
                    break;
            }
            
            if (moved) {
                this.addRandomTile();
                this.updateDisplay();
                this.checkGameState();
            }
        });
        
        // Touch/swipe controls
        let touchStartX, touchStartY, touchEndX, touchEndY;
        
        this.gridContainer.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        }, { passive: true });
        
        this.gridContainer.addEventListener('touchend', (e) => {
            if (this.over) return;
            
            touchEndX = e.changedTouches[0].clientX;
            touchEndY = e.changedTouches[0].clientY;
            
            const deltaX = touchEndX - touchStartX;
            const deltaY = touchEndY - touchStartY;
            const minSwipeDistance = 30;
            
            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                // Horizontal swipe
                if (Math.abs(deltaX) > minSwipeDistance) {
                    if (deltaX > 0) {
                        this.move('right');
                    } else {
                        this.move('left');
                    }
                    this.addRandomTile();
                    this.updateDisplay();
                    this.checkGameState();
                }
            } else {
                // Vertical swipe
                if (Math.abs(deltaY) > minSwipeDistance) {
                    if (deltaY > 0) {
                        this.move('down');
                    } else {
                        this.move('up');
                    }
                    this.addRandomTile();
                    this.updateDisplay();
                    this.checkGameState();
                }
            }
        }, { passive: true });
        
        // Button listeners
        this.newGameBtn.addEventListener('click', () => this.init());
        this.tryAgainBtn.addEventListener('click', () => this.init());
        
        // Handle window resize to reposition tiles
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                this.repositionAllTiles();
            }, 100);
        });
    }
    
    repositionAllTiles() {
        const tiles = Array.from(this.gridContainer.querySelectorAll('.tile'));
        const tilesToPosition = tiles.map(tile => {
            const row = parseInt(tile.dataset.row);
            const col = parseInt(tile.dataset.col);
            return { tile, row, col };
        }).filter(item => !isNaN(item.row) && !isNaN(item.col));
        
        if (tilesToPosition.length > 0) {
            this.positionTiles(tilesToPosition);
        }
    }
    
    addRandomTile() {
        const emptyCells = [];
        for (let i = 0; i < this.size; i++) {
            for (let j = 0; j < this.size; j++) {
                if (this.grid[i][j] === 0) {
                    emptyCells.push({ row: i, col: j });
                }
            }
        }
        
        if (emptyCells.length > 0) {
            const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            this.grid[randomCell.row][randomCell.col] = Math.random() < 0.9 ? 2 : 4;
        }
    }
    
    move(direction) {
        let moved = false;
        
        switch(direction) {
            case 'up':
                moved = this.moveUp();
                break;
            case 'down':
                moved = this.moveDown();
                break;
            case 'left':
                moved = this.moveLeft();
                break;
            case 'right':
                moved = this.moveRight();
                break;
        }
        
        return moved;
    }
    
    moveLeft() {
        const previousGrid = JSON.stringify(this.grid);
        
        for (let i = 0; i < this.size; i++) {
            const row = this.grid[i].filter(val => val !== 0);
            const newRow = [];
            let j = 0;
            
            while (j < row.length) {
                if (j < row.length - 1 && row[j] === row[j + 1]) {
                    const mergedValue = row[j] * 2;
                    newRow.push(mergedValue);
                    this.score += mergedValue;
                    j += 2;
                } else {
                    newRow.push(row[j]);
                    j++;
                }
            }
            
            while (newRow.length < this.size) {
                newRow.push(0);
            }
            
            this.grid[i] = newRow;
        }
        
        return JSON.stringify(this.grid) !== previousGrid;
    }
    
    moveRight() {
        const previousGrid = JSON.stringify(this.grid);
        
        for (let i = 0; i < this.size; i++) {
            const row = this.grid[i].filter(val => val !== 0);
            const newRow = [];
            let j = row.length - 1;
            
            while (j >= 0) {
                if (j > 0 && row[j] === row[j - 1]) {
                    const mergedValue = row[j] * 2;
                    newRow.unshift(mergedValue);
                    this.score += mergedValue;
                    j -= 2;
                } else {
                    newRow.unshift(row[j]);
                    j--;
                }
            }
            
            while (newRow.length < this.size) {
                newRow.unshift(0);
            }
            
            this.grid[i] = newRow;
        }
        
        return JSON.stringify(this.grid) !== previousGrid;
    }
    
    moveUp() {
        const previousGrid = JSON.stringify(this.grid);
        
        for (let j = 0; j < this.size; j++) {
            const column = [];
            for (let i = 0; i < this.size; i++) {
                if (this.grid[i][j] !== 0) {
                    column.push(this.grid[i][j]);
                }
            }
            
            const newColumn = [];
            let i = 0;
            
            while (i < column.length) {
                if (i < column.length - 1 && column[i] === column[i + 1]) {
                    const mergedValue = column[i] * 2;
                    newColumn.push(mergedValue);
                    this.score += mergedValue;
                    i += 2;
                } else {
                    newColumn.push(column[i]);
                    i++;
                }
            }
            
            while (newColumn.length < this.size) {
                newColumn.push(0);
            }
            
            for (let i = 0; i < this.size; i++) {
                this.grid[i][j] = newColumn[i];
            }
        }
        
        return JSON.stringify(this.grid) !== previousGrid;
    }
    
    moveDown() {
        const previousGrid = JSON.stringify(this.grid);
        
        for (let j = 0; j < this.size; j++) {
            const column = [];
            for (let i = 0; i < this.size; i++) {
                if (this.grid[i][j] !== 0) {
                    column.push(this.grid[i][j]);
                }
            }
            
            const newColumn = [];
            let i = column.length - 1;
            
            while (i >= 0) {
                if (i > 0 && column[i] === column[i - 1]) {
                    const mergedValue = column[i] * 2;
                    newColumn.unshift(mergedValue);
                    this.score += mergedValue;
                    i -= 2;
                } else {
                    newColumn.unshift(column[i]);
                    i--;
                }
            }
            
            while (newColumn.length < this.size) {
                newColumn.unshift(0);
            }
            
            for (let i = 0; i < this.size; i++) {
                this.grid[i][j] = newColumn[i];
            }
        }
        
        return JSON.stringify(this.grid) !== previousGrid;
    }
    
    updateDisplay() {
        // Remove all existing tiles
        const existingTiles = this.gridContainer.querySelectorAll('.tile');
        existingTiles.forEach(tile => tile.remove());
        
        const tilesToPosition = [];
        
        // Create all tiles first
        for (let i = 0; i < this.size; i++) {
            for (let j = 0; j < this.size; j++) {
                if (this.grid[i][j] !== 0) {
                    const tile = document.createElement('div');
                    tile.className = 'tile';
                    tile.setAttribute('data-value', this.grid[i][j]);
                    
                    const value = this.grid[i][j];
                    const tileInfo = TILE_VALUES[value] || { label: value.toString(), emoji: '✨' };
                    
                    tile.innerHTML = `
                        <div style="font-size: 1.2em;">${tileInfo.emoji}</div>
                        <div class="tile-label">${tileInfo.label}</div>
                    `;
                    
                    // Store position for easier repositioning
                    tile.dataset.row = i;
                    tile.dataset.col = j;
                    
                    this.gridContainer.appendChild(tile);
                    tilesToPosition.push({ tile, row: i, col: j });
                }
            }
        }
        
        // Position all tiles after DOM is updated
        this.positionTiles(tilesToPosition);
        
        this.updateScore();
    }
    
    positionTiles(tiles) {
        // Calculate positions immediately and also on next frame for accuracy
        const positionTilesNow = () => {
            const containerRect = this.gridContainer.getBoundingClientRect();
            if (containerRect.width === 0 || containerRect.height === 0) {
                // Container not yet laid out, try again
                requestAnimationFrame(positionTilesNow);
                return;
            }
            
            const containerPadding = 10;
            const gapSize = 10;
            const availableWidth = containerRect.width - (containerPadding * 2);
            const availableHeight = containerRect.height - (containerPadding * 2);
            const cellWidth = (availableWidth - gapSize * (this.size - 1)) / this.size;
            const cellHeight = (availableHeight - gapSize * (this.size - 1)) / this.size;
            
            tiles.forEach(({ tile, row, col }) => {
                tile.style.width = `${cellWidth}px`;
                tile.style.height = `${cellHeight}px`;
                tile.style.left = `${containerPadding + col * (cellWidth + gapSize)}px`;
                tile.style.top = `${containerPadding + row * (cellHeight + gapSize)}px`;
            });
        };
        
        // Try immediate positioning, fall back to requestAnimationFrame if needed
        if (this.gridContainer.offsetWidth > 0) {
            positionTilesNow();
        } else {
            requestAnimationFrame(positionTilesNow);
        }
    }
    
    updateScore() {
        this.scoreElement.textContent = this.score.toLocaleString();
        if (this.score > this.bestScore) {
            this.bestScore = this.score;
            localStorage.setItem('bestScore', this.bestScore);
            this.updateBestScore();
        }
    }
    
    updateBestScore() {
        this.bestScoreElement.textContent = this.bestScore.toLocaleString();
    }
    
    checkGameState() {
        // Check for win condition (reached Symbiosis - 32768)
        if (!this.won) {
            for (let i = 0; i < this.size; i++) {
                for (let j = 0; j < this.size; j++) {
                    if (this.grid[i][j] === 32768) {
                        this.won = true;
                        this.showMessage('Symbiosis Achieved! 🔗', 'win');
                        return;
                    }
                }
            }
        }
        
        // Check for game over
        if (this.isGameOver()) {
            this.over = true;
            this.showMessage('Game Over!', 'game-over');
        }
    }
    
    isGameOver() {
        // Check for empty cells
        for (let i = 0; i < this.size; i++) {
            for (let j = 0; j < this.size; j++) {
                if (this.grid[i][j] === 0) {
                    return false;
                }
            }
        }
        
        // Check for possible merges
        for (let i = 0; i < this.size; i++) {
            for (let j = 0; j < this.size; j++) {
                const current = this.grid[i][j];
                // Check right neighbor
                if (j < this.size - 1 && this.grid[i][j + 1] === current) {
                    return false;
                }
                // Check bottom neighbor
                if (i < this.size - 1 && this.grid[i + 1][j] === current) {
                    return false;
                }
            }
        }
        
        return true;
    }
    
    showMessage(text, type) {
        this.gameMessage.className = `game-message show ${type}`;
        this.gameMessage.querySelector('p').textContent = text;
    }
    
    hideMessage() {
        this.gameMessage.className = 'game-message';
    }
}

// Initialize game when page loads
window.addEventListener('DOMContentLoaded', () => {
    new Game2048();
});
