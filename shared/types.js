// Shared types and constants for emoji multiplayer game

// Player model structure
const PlayerModel = {
    id: '',           // Unique player identifier
    sessionId: '',    // Game session identifier
    character: '',    // Selected emoji character
    position: {
        x: 0,         // X coordinate in game world
        y: 0          // Y coordinate in game world
    },
    lastUpdate: null  // Last activity timestamp
};

// Game session model structure
const GameSessionModel = {
    id: '',                    // Unique session identifier
    players: new Map(),        // Active players in session
    worldBounds: {
        width: 800,            // World width in pixels
        height: 600            // World height in pixels
    },
    createdAt: null,           // Session creation time
    lastActivity: null         // Last player activity
};

// Character pool model structure
const CharacterPoolModel = {
    sessionId: '',
    availableEmojis: [],       // Pool of 50 random emojis
    reservedEmojis: new Map(), // emoji -> playerId mapping
    generatedAt: null
};

module.exports = {
    PlayerModel,
    GameSessionModel,
    CharacterPoolModel
};