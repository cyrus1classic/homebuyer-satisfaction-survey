/**
 * Data models and validation functions for the emoji multiplayer game
 */

const { v4: uuidv4 } = require('uuid');

/**
 * Player data model
 */
class Player {
    constructor(id, sessionId, character = null, position = { x: 0, y: 0 }) {
        this.id = id || uuidv4();
        this.sessionId = sessionId;
        this.character = character;
        this.position = { ...position };
        this.lastUpdate = new Date();
    }

    /**
     * Validates player data
     * @param {Object} playerData - Player data to validate
     * @returns {boolean} - True if valid
     */
    static isValid(playerData) {
        if (!playerData || typeof playerData !== 'object') return false;
        
        return (
            typeof playerData.id === 'string' && playerData.id.length > 0 &&
            typeof playerData.sessionId === 'string' && playerData.sessionId.length > 0 &&
            (playerData.character === null || typeof playerData.character === 'string') &&
            playerData.position &&
            typeof playerData.position.x === 'number' &&
            typeof playerData.position.y === 'number' &&
            playerData.lastUpdate instanceof Date
        );
    }

    /**
     * Updates player position
     * @param {number} x - New X coordinate
     * @param {number} y - New Y coordinate
     */
    updatePosition(x, y) {
        this.position.x = x;
        this.position.y = y;
        this.lastUpdate = new Date();
    }

    /**
     * Sets player character
     * @param {string} character - Emoji character
     */
    setCharacter(character) {
        this.character = character;
        this.lastUpdate = new Date();
    }

    /**
     * Converts to plain object for serialization
     * @returns {Object} - Plain object representation
     */
    toJSON() {
        return {
            id: this.id,
            sessionId: this.sessionId,
            character: this.character,
            position: { ...this.position },
            lastUpdate: this.lastUpdate
        };
    }
}

/**
 * Game Session data model
 */
class GameSession {
    constructor(id, worldBounds = { width: 800, height: 600 }) {
        this.id = id || uuidv4();
        this.players = new Map();
        this.worldBounds = { ...worldBounds };
        this.createdAt = new Date();
        this.lastActivity = new Date();
    }

    /**
     * Validates game session data
     * @param {Object} sessionData - Session data to validate
     * @returns {boolean} - True if valid
     */
    static isValid(sessionData) {
        if (!sessionData || typeof sessionData !== 'object') return false;
        
        return (
            typeof sessionData.id === 'string' && sessionData.id.length > 0 &&
            sessionData.players instanceof Map &&
            sessionData.worldBounds &&
            typeof sessionData.worldBounds.width === 'number' && sessionData.worldBounds.width > 0 &&
            typeof sessionData.worldBounds.height === 'number' && sessionData.worldBounds.height > 0 &&
            sessionData.createdAt instanceof Date &&
            sessionData.lastActivity instanceof Date
        );
    }

    /**
     * Adds a player to the session
     * @param {Player} player - Player to add
     * @returns {boolean} - True if successfully added
     */
    addPlayer(player) {
        if (!Player.isValid(player) || player.sessionId !== this.id) {
            return false;
        }
        
        this.players.set(player.id, player);
        this.lastActivity = new Date();
        return true;
    }

    /**
     * Removes a player from the session
     * @param {string} playerId - ID of player to remove
     * @returns {boolean} - True if successfully removed
     */
    removePlayer(playerId) {
        const removed = this.players.delete(playerId);
        if (removed) {
            this.lastActivity = new Date();
        }
        return removed;
    }

    /**
     * Gets a player by ID
     * @param {string} playerId - Player ID
     * @returns {Player|null} - Player or null if not found
     */
    getPlayer(playerId) {
        return this.players.get(playerId) || null;
    }

    /**
     * Gets all players as array
     * @returns {Player[]} - Array of players
     */
    getAllPlayers() {
        return Array.from(this.players.values());
    }

    /**
     * Checks if position is within world bounds
     * @param {number} x - X coordinate
     * @param {number} y - Y coordinate
     * @returns {boolean} - True if within bounds
     */
    isPositionValid(x, y) {
        return (
            typeof x === 'number' && typeof y === 'number' &&
            x >= 0 && x <= this.worldBounds.width &&
            y >= 0 && y <= this.worldBounds.height
        );
    }

    /**
     * Updates player position if valid
     * @param {string} playerId - Player ID
     * @param {number} x - New X coordinate
     * @param {number} y - New Y coordinate
     * @returns {boolean} - True if successfully updated
     */
    updatePlayerPosition(playerId, x, y) {
        if (!this.isPositionValid(x, y)) {
            return false;
        }

        const player = this.getPlayer(playerId);
        if (!player) {
            return false;
        }

        player.updatePosition(x, y);
        this.lastActivity = new Date();
        return true;
    }

    /**
     * Converts to plain object for serialization
     * @returns {Object} - Plain object representation
     */
    toJSON() {
        return {
            id: this.id,
            players: Object.fromEntries(
                Array.from(this.players.entries()).map(([id, player]) => [id, player.toJSON()])
            ),
            worldBounds: { ...this.worldBounds },
            createdAt: this.createdAt,
            lastActivity: this.lastActivity
        };
    }
}

/**
 * Character Pool data model
 */
class CharacterPool {
    constructor(sessionId, availableEmojis = []) {
        this.sessionId = sessionId;
        this.availableEmojis = [...availableEmojis];
        this.reservedEmojis = new Map(); // emoji -> playerId mapping
        this.generatedAt = new Date();
    }

    /**
     * Validates character pool data
     * @param {Object} poolData - Pool data to validate
     * @returns {boolean} - True if valid
     */
    static isValid(poolData) {
        if (!poolData || typeof poolData !== 'object') return false;
        
        return (
            typeof poolData.sessionId === 'string' && poolData.sessionId.length > 0 &&
            Array.isArray(poolData.availableEmojis) &&
            poolData.reservedEmojis instanceof Map &&
            poolData.generatedAt instanceof Date
        );
    }

    /**
     * Checks if a character is available for selection
     * @param {string} emoji - Emoji character to check
     * @returns {boolean} - True if available
     */
    isCharacterAvailable(emoji) {
        return this.availableEmojis.includes(emoji) && !this.reservedEmojis.has(emoji);
    }

    /**
     * Reserves a character for a player
     * @param {string} emoji - Emoji character to reserve
     * @param {string} playerId - Player ID
     * @returns {boolean} - True if successfully reserved
     */
    reserveCharacter(emoji, playerId) {
        if (!this.isCharacterAvailable(emoji)) {
            return false;
        }

        this.reservedEmojis.set(emoji, playerId);
        return true;
    }

    /**
     * Releases a character from reservation
     * @param {string} emoji - Emoji character to release
     * @returns {boolean} - True if successfully released
     */
    releaseCharacter(emoji) {
        return this.reservedEmojis.delete(emoji);
    }

    /**
     * Gets all available (unreserved) characters
     * @returns {string[]} - Array of available emoji characters
     */
    getAvailableCharacters() {
        return this.availableEmojis.filter(emoji => !this.reservedEmojis.has(emoji));
    }

    /**
     * Gets the player ID who reserved a character
     * @param {string} emoji - Emoji character
     * @returns {string|null} - Player ID or null if not reserved
     */
    getReservingPlayer(emoji) {
        return this.reservedEmojis.get(emoji) || null;
    }

    /**
     * Converts to plain object for serialization
     * @returns {Object} - Plain object representation
     */
    toJSON() {
        return {
            sessionId: this.sessionId,
            availableEmojis: [...this.availableEmojis],
            reservedEmojis: Object.fromEntries(this.reservedEmojis),
            generatedAt: this.generatedAt
        };
    }
}

/**
 * Utility functions for model manipulation
 */
const ModelUtils = {
    /**
     * Creates a new player with validation
     * @param {string} sessionId - Session ID
     * @param {Object} options - Optional player data
     * @returns {Player} - New player instance
     */
    createPlayer(sessionId, options = {}) {
        if (!sessionId || typeof sessionId !== 'string') {
            throw new Error('Valid session ID is required');
        }

        return new Player(
            options.id,
            sessionId,
            options.character || null,
            options.position || { x: 0, y: 0 }
        );
    },

    /**
     * Creates a new game session with validation
     * @param {Object} options - Optional session data
     * @returns {GameSession} - New session instance
     */
    createGameSession(options = {}) {
        return new GameSession(
            options.id,
            options.worldBounds || { width: 800, height: 600 }
        );
    },

    /**
     * Creates a new character pool with validation
     * @param {string} sessionId - Session ID
     * @param {string[]} emojis - Array of emoji characters
     * @returns {CharacterPool} - New character pool instance
     */
    createCharacterPool(sessionId, emojis = []) {
        if (!sessionId || typeof sessionId !== 'string') {
            throw new Error('Valid session ID is required');
        }

        if (!Array.isArray(emojis)) {
            throw new Error('Emojis must be an array');
        }

        return new CharacterPool(sessionId, emojis);
    },

    /**
     * Validates position coordinates
     * @param {number} x - X coordinate
     * @param {number} y - Y coordinate
     * @returns {boolean} - True if valid coordinates
     */
    isValidPosition(x, y) {
        return typeof x === 'number' && typeof y === 'number' && 
               !isNaN(x) && !isNaN(y) && isFinite(x) && isFinite(y);
    },

    /**
     * Clamps position to world bounds
     * @param {number} x - X coordinate
     * @param {number} y - Y coordinate
     * @param {Object} worldBounds - World boundaries
     * @returns {Object} - Clamped position
     */
    clampPosition(x, y, worldBounds) {
        return {
            x: Math.max(0, Math.min(x, worldBounds.width)),
            y: Math.max(0, Math.min(y, worldBounds.height))
        };
    }
};

module.exports = {
    Player,
    GameSession,
    CharacterPool,
    ModelUtils
};