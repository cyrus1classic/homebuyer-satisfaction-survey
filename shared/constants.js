// Shared constants for emoji multiplayer game

const GAME_CONFIG = {
    WORLD_WIDTH: 800,
    WORLD_HEIGHT: 600,
    CHARACTER_POOL_SIZE: 50,
    MAX_PLAYERS_PER_SESSION: 20,
    SESSION_TIMEOUT: 30 * 60 * 1000, // 30 minutes
    POSITION_UPDATE_INTERVAL: 100, // milliseconds
};

const EMOJI_RANGES = [
    // Smileys & Emotion
    [0x1F600, 0x1F64F],
    // People & Body
    [0x1F466, 0x1F487],
    // Animals & Nature
    [0x1F400, 0x1F43F],
    // Food & Drink
    [0x1F32D, 0x1F37F],
    // Activities
    [0x1F3A0, 0x1F3CF],
    // Objects
    [0x1F4A0, 0x1F4FF],
];

module.exports = {
    GAME_CONFIG,
    EMOJI_RANGES
};