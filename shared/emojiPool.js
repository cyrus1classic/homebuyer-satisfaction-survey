/**
 * Emoji character pool management for the multiplayer game
 */

const { CharacterPool } = require('./models');

/**
 * Unicode ranges for different emoji categories
 */
const EMOJI_RANGES = {
    // Smileys & Emotion
    smileys: [0x1F600, 0x1F64F],
    // People & Body
    people: [0x1F466, 0x1F487],
    // Animals & Nature
    animals: [0x1F400, 0x1F4FF],
    // Food & Drink
    food: [0x1F32D, 0x1F37F],
    // Activities
    activities: [0x26BD, 0x26BE],
    // Travel & Places
    travel: [0x1F680, 0x1F6C5],
    // Objects
    objects: [0x1F4A0, 0x1F4FC],
    // Symbols
    symbols: [0x2600, 0x26FF],
    // Additional emojis
    misc: [0x1F910, 0x1F96B]
};

/**
 * Common emoji characters that work well in games
 */
const GAME_FRIENDLY_EMOJIS = [
    // Smileys
    '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇',
    '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚',
    '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩',
    
    // Animals
    '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯',
    '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🐤', '🐣',
    
    // Food
    '🍎', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🍈', '🍒', '🍑',
    '🥝', '🍅', '🍆', '🥑', '🥦', '🥒', '🌶️', '🌽', '🥕', '🧄',
    
    // Objects & Symbols
    '⭐', '🌟', '💫', '✨', '⚡', '💥', '💢', '💨', '💦', '💧',
    '🌈', '☀️', '🌙', '⭐', '🌸', '🌺', '🌻', '🌷', '🌹', '🥀',
    
    // Activities & Sports
    '⚽', '🏀', '🏈', '⚾', '🎾', '🏐', '🏉', '🎱', '🏓', '🏸',
    '🥅', '🏆', '🥇', '🥈', '🥉', '🏅', '🎖️', '🏵️', '🎗️', '🎫'
];

/**
 * EmojiPoolManager class for handling emoji character pools
 */
class EmojiPoolManager {
    constructor() {
        this.sessionPools = new Map(); // sessionId -> CharacterPool
    }

    /**
     * Generates 50 random emojis from Unicode ranges
     * @returns {string[]} - Array of 50 random emoji characters
     */
    generateRandomEmojis() {
        const emojis = new Set();
        const maxAttempts = 200; // Prevent infinite loops
        let attempts = 0;

        // First, try to use game-friendly emojis
        const shuffledGameEmojis = [...GAME_FRIENDLY_EMOJIS].sort(() => Math.random() - 0.5);
        
        // Take up to 50 from the game-friendly list
        for (let i = 0; i < Math.min(50, shuffledGameEmojis.length); i++) {
            emojis.add(shuffledGameEmojis[i]);
        }

        // If we need more emojis, generate from Unicode ranges
        while (emojis.size < 50 && attempts < maxAttempts) {
            const rangeKeys = Object.keys(EMOJI_RANGES);
            const randomRange = rangeKeys[Math.floor(Math.random() * rangeKeys.length)];
            const [start, end] = EMOJI_RANGES[randomRange];
            
            const codePoint = Math.floor(Math.random() * (end - start + 1)) + start;
            const emoji = String.fromCodePoint(codePoint);
            
            // Basic validation - check if it's a valid emoji character
            if (this.isValidEmoji(emoji)) {
                emojis.add(emoji);
            }
            
            attempts++;
        }

        // Convert to array and ensure we have exactly 50
        const emojiArray = Array.from(emojis);
        
        // If we still don't have 50, pad with game-friendly emojis
        while (emojiArray.length < 50) {
            const randomGameEmoji = GAME_FRIENDLY_EMOJIS[Math.floor(Math.random() * GAME_FRIENDLY_EMOJIS.length)];
            if (!emojiArray.includes(randomGameEmoji)) {
                emojiArray.push(randomGameEmoji);
            }
        }

        return emojiArray.slice(0, 50);
    }

    /**
     * Basic validation for emoji characters
     * @param {string} emoji - Emoji character to validate
     * @returns {boolean} - True if valid emoji
     */
    isValidEmoji(emoji) {
        if (!emoji || typeof emoji !== 'string') return false;
        
        // Check if it's a single character or valid emoji sequence
        const codePoints = [...emoji];
        if (codePoints.length === 0 || codePoints.length > 4) return false;
        
        // Check if it contains emoji-like code points
        return codePoints.some(char => {
            const codePoint = char.codePointAt(0);
            return (
                (codePoint >= 0x1F600 && codePoint <= 0x1F64F) || // Emoticons
                (codePoint >= 0x1F300 && codePoint <= 0x1F5FF) || // Misc Symbols
                (codePoint >= 0x1F680 && codePoint <= 0x1F6FF) || // Transport
                (codePoint >= 0x1F700 && codePoint <= 0x1F77F) || // Alchemical
                (codePoint >= 0x2600 && codePoint <= 0x26FF) ||   // Misc symbols
                (codePoint >= 0x2700 && codePoint <= 0x27BF)      // Dingbats
            );
        });
    }

    /**
     * Creates or gets a character pool for a session
     * @param {string} sessionId - Game session ID
     * @returns {CharacterPool} - Character pool for the session
     */
    getOrCreatePool(sessionId) {
        if (!sessionId || typeof sessionId !== 'string') {
            throw new Error('Valid session ID is required');
        }

        if (!this.sessionPools.has(sessionId)) {
            const emojis = this.generateRandomEmojis();
            const pool = new CharacterPool(sessionId, emojis);
            this.sessionPools.set(sessionId, pool);
        }

        return this.sessionPools.get(sessionId);
    }

    /**
     * Gets the character pool for a session
     * @param {string} sessionId - Game session ID
     * @returns {CharacterPool|null} - Character pool or null if not found
     */
    getPool(sessionId) {
        return this.sessionPools.get(sessionId) || null;
    }

    /**
     * Reserves a character for a player
     * @param {string} sessionId - Game session ID
     * @param {string} emoji - Emoji character to reserve
     * @param {string} playerId - Player ID
     * @returns {boolean} - True if successfully reserved
     */
    reserveCharacter(sessionId, emoji, playerId) {
        const pool = this.getPool(sessionId);
        if (!pool) {
            return false;
        }

        return pool.reserveCharacter(emoji, playerId);
    }

    /**
     * Releases a character from reservation
     * @param {string} sessionId - Game session ID
     * @param {string} emoji - Emoji character to release
     * @returns {boolean} - True if successfully released
     */
    releaseCharacter(sessionId, emoji) {
        const pool = this.getPool(sessionId);
        if (!pool) {
            return false;
        }

        return pool.releaseCharacter(emoji);
    }

    /**
     * Checks if a character is available for selection
     * @param {string} sessionId - Game session ID
     * @param {string} emoji - Emoji character to check
     * @returns {boolean} - True if available
     */
    isCharacterAvailable(sessionId, emoji) {
        const pool = this.getPool(sessionId);
        if (!pool) {
            return false;
        }

        return pool.isCharacterAvailable(emoji);
    }

    /**
     * Gets all available characters for a session
     * @param {string} sessionId - Game session ID
     * @returns {string[]} - Array of available emoji characters
     */
    getAvailableCharacters(sessionId) {
        const pool = this.getPool(sessionId);
        if (!pool) {
            return [];
        }

        return pool.getAvailableCharacters();
    }

    /**
     * Gets all characters (available and reserved) for a session
     * @param {string} sessionId - Game session ID
     * @returns {string[]} - Array of all emoji characters
     */
    getAllCharacters(sessionId) {
        const pool = this.getPool(sessionId);
        if (!pool) {
            return [];
        }

        return [...pool.availableEmojis];
    }

    /**
     * Refreshes the character pool for a session (generates new random emojis)
     * @param {string} sessionId - Game session ID
     * @returns {boolean} - True if successfully refreshed
     */
    refreshPool(sessionId) {
        if (!sessionId || typeof sessionId !== 'string') {
            return false;
        }

        const emojis = this.generateRandomEmojis();
        const pool = new CharacterPool(sessionId, emojis);
        this.sessionPools.set(sessionId, pool);
        return true;
    }

    /**
     * Removes a character pool for a session
     * @param {string} sessionId - Game session ID
     * @returns {boolean} - True if successfully removed
     */
    removePool(sessionId) {
        return this.sessionPools.delete(sessionId);
    }

    /**
     * Gets the number of active pools
     * @returns {number} - Number of active character pools
     */
    getActivePoolCount() {
        return this.sessionPools.size;
    }

    /**
     * Cleans up old or inactive pools
     * @param {number} maxAgeMs - Maximum age in milliseconds (default: 1 hour)
     * @returns {number} - Number of pools cleaned up
     */
    cleanupOldPools(maxAgeMs = 60 * 60 * 1000) {
        const now = new Date();
        let cleanedCount = 0;

        for (const [sessionId, pool] of this.sessionPools.entries()) {
            const age = now - pool.generatedAt;
            if (age > maxAgeMs) {
                this.sessionPools.delete(sessionId);
                cleanedCount++;
            }
        }

        return cleanedCount;
    }
}

// Create a singleton instance
const emojiPoolManager = new EmojiPoolManager();

module.exports = {
    EmojiPoolManager,
    emojiPoolManager,
    EMOJI_RANGES,
    GAME_FRIENDLY_EMOJIS
};