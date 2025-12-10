// Test shared modules

const { PlayerModel, GameSessionModel, CharacterPoolModel } = require('../../shared/types');
const { GAME_CONFIG, EMOJI_RANGES } = require('../../shared/constants');

describe('Shared Types', () => {
    test('PlayerModel should have correct structure', () => {
        expect(PlayerModel).toHaveProperty('id');
        expect(PlayerModel).toHaveProperty('sessionId');
        expect(PlayerModel).toHaveProperty('character');
        expect(PlayerModel).toHaveProperty('position');
        expect(PlayerModel.position).toHaveProperty('x');
        expect(PlayerModel.position).toHaveProperty('y');
        expect(PlayerModel).toHaveProperty('lastUpdate');
    });

    test('GameSessionModel should have correct structure', () => {
        expect(GameSessionModel).toHaveProperty('id');
        expect(GameSessionModel).toHaveProperty('players');
        expect(GameSessionModel).toHaveProperty('worldBounds');
        expect(GameSessionModel.worldBounds).toHaveProperty('width');
        expect(GameSessionModel.worldBounds).toHaveProperty('height');
        expect(GameSessionModel).toHaveProperty('createdAt');
        expect(GameSessionModel).toHaveProperty('lastActivity');
    });

    test('CharacterPoolModel should have correct structure', () => {
        expect(CharacterPoolModel).toHaveProperty('sessionId');
        expect(CharacterPoolModel).toHaveProperty('availableEmojis');
        expect(CharacterPoolModel).toHaveProperty('reservedEmojis');
        expect(CharacterPoolModel).toHaveProperty('generatedAt');
    });
});

describe('Shared Constants', () => {
    test('GAME_CONFIG should have required properties', () => {
        expect(GAME_CONFIG).toHaveProperty('WORLD_WIDTH');
        expect(GAME_CONFIG).toHaveProperty('WORLD_HEIGHT');
        expect(GAME_CONFIG).toHaveProperty('CHARACTER_POOL_SIZE');
        expect(GAME_CONFIG.CHARACTER_POOL_SIZE).toBe(50);
        expect(GAME_CONFIG).toHaveProperty('MAX_PLAYERS_PER_SESSION');
        expect(GAME_CONFIG).toHaveProperty('SESSION_TIMEOUT');
        expect(GAME_CONFIG).toHaveProperty('POSITION_UPDATE_INTERVAL');
    });

    test('EMOJI_RANGES should be an array of ranges', () => {
        expect(Array.isArray(EMOJI_RANGES)).toBe(true);
        expect(EMOJI_RANGES.length).toBeGreaterThan(0);
        
        // Each range should be an array of two numbers
        EMOJI_RANGES.forEach(range => {
            expect(Array.isArray(range)).toBe(true);
            expect(range.length).toBe(2);
            expect(typeof range[0]).toBe('number');
            expect(typeof range[1]).toBe('number');
            expect(range[1]).toBeGreaterThan(range[0]);
        });
    });
});