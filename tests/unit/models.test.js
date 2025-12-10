/**
 * Tests for data models
 */

const { Player, GameSession, CharacterPool, ModelUtils } = require('../../shared/models');
const { EmojiPoolManager, emojiPoolManager } = require('../../shared/emojiPool');

describe('Data Models', () => {
    describe('Player Model', () => {
        test('should create valid player', () => {
            const player = new Player('player1', 'session1', '😀', { x: 10, y: 20 });
            
            expect(player.id).toBe('player1');
            expect(player.sessionId).toBe('session1');
            expect(player.character).toBe('😀');
            expect(player.position).toEqual({ x: 10, y: 20 });
            expect(player.lastUpdate).toBeInstanceOf(Date);
        });

        test('should validate player data correctly', () => {
            const validPlayer = new Player('player1', 'session1');
            expect(Player.isValid(validPlayer)).toBe(true);
            
            expect(Player.isValid(null)).toBe(false);
            expect(Player.isValid({})).toBe(false);
            expect(Player.isValid({ id: '', sessionId: 'session1' })).toBe(false);
        });

        test('should update position correctly', () => {
            const player = new Player('player1', 'session1');
            const oldUpdate = player.lastUpdate;
            
            // Wait a bit to ensure timestamp changes
            setTimeout(() => {
                player.updatePosition(50, 60);
                expect(player.position).toEqual({ x: 50, y: 60 });
                expect(player.lastUpdate).not.toEqual(oldUpdate);
            }, 10);
        });
    });

    describe('GameSession Model', () => {
        test('should create valid game session', () => {
            const session = new GameSession('session1', { width: 1000, height: 800 });
            
            expect(session.id).toBe('session1');
            expect(session.players).toBeInstanceOf(Map);
            expect(session.worldBounds).toEqual({ width: 1000, height: 800 });
            expect(session.createdAt).toBeInstanceOf(Date);
        });

        test('should add and remove players correctly', () => {
            const session = new GameSession('session1');
            const player = new Player('player1', 'session1');
            
            expect(session.addPlayer(player)).toBe(true);
            expect(session.players.size).toBe(1);
            expect(session.getPlayer('player1')).toBe(player);
            
            expect(session.removePlayer('player1')).toBe(true);
            expect(session.players.size).toBe(0);
            expect(session.getPlayer('player1')).toBe(null);
        });

        test('should validate positions correctly', () => {
            const session = new GameSession('session1', { width: 800, height: 600 });
            
            expect(session.isPositionValid(400, 300)).toBe(true);
            expect(session.isPositionValid(0, 0)).toBe(true);
            expect(session.isPositionValid(800, 600)).toBe(true);
            expect(session.isPositionValid(-10, 300)).toBe(false);
            expect(session.isPositionValid(900, 300)).toBe(false);
        });
    });

    describe('CharacterPool Model', () => {
        test('should create valid character pool', () => {
            const emojis = ['😀', '😃', '😄', '😁', '😆'];
            const pool = new CharacterPool('session1', emojis);
            
            expect(pool.sessionId).toBe('session1');
            expect(pool.availableEmojis).toEqual(emojis);
            expect(pool.reservedEmojis).toBeInstanceOf(Map);
            expect(pool.generatedAt).toBeInstanceOf(Date);
        });

        test('should handle character reservation correctly', () => {
            const emojis = ['😀', '😃', '😄'];
            const pool = new CharacterPool('session1', emojis);
            
            expect(pool.isCharacterAvailable('😀')).toBe(true);
            expect(pool.reserveCharacter('😀', 'player1')).toBe(true);
            expect(pool.isCharacterAvailable('😀')).toBe(false);
            expect(pool.getReservingPlayer('😀')).toBe('player1');
            
            expect(pool.releaseCharacter('😀')).toBe(true);
            expect(pool.isCharacterAvailable('😀')).toBe(true);
        });
    });
});

describe('EmojiPoolManager', () => {
    test('should generate 50 random emojis', () => {
        const manager = new EmojiPoolManager();
        const emojis = manager.generateRandomEmojis();
        
        expect(emojis).toHaveLength(50);
        expect(Array.isArray(emojis)).toBe(true);
        
        // Check that all are strings
        emojis.forEach(emoji => {
            expect(typeof emoji).toBe('string');
            expect(emoji.length).toBeGreaterThan(0);
        });
    });

    test('should create and manage character pools', () => {
        const manager = new EmojiPoolManager();
        const sessionId = 'test-session';
        
        const pool1 = manager.getOrCreatePool(sessionId);
        const pool2 = manager.getOrCreatePool(sessionId);
        
        expect(pool1).toBe(pool2); // Should return same instance
        expect(pool1.sessionId).toBe(sessionId);
        expect(pool1.availableEmojis).toHaveLength(50);
    });

    test('should handle character reservation through manager', () => {
        const manager = new EmojiPoolManager();
        const sessionId = 'test-session';
        
        const pool = manager.getOrCreatePool(sessionId);
        const firstEmoji = pool.availableEmojis[0];
        
        expect(manager.isCharacterAvailable(sessionId, firstEmoji)).toBe(true);
        expect(manager.reserveCharacter(sessionId, firstEmoji, 'player1')).toBe(true);
        expect(manager.isCharacterAvailable(sessionId, firstEmoji)).toBe(false);
        
        expect(manager.releaseCharacter(sessionId, firstEmoji)).toBe(true);
        expect(manager.isCharacterAvailable(sessionId, firstEmoji)).toBe(true);
    });
});

describe('ModelUtils', () => {
    test('should create models with validation', () => {
        const player = ModelUtils.createPlayer('session1', { character: '😀' });
        expect(player.sessionId).toBe('session1');
        expect(player.character).toBe('😀');
        
        const session = ModelUtils.createGameSession({ worldBounds: { width: 1000, height: 800 } });
        expect(session.worldBounds).toEqual({ width: 1000, height: 800 });
        
        const pool = ModelUtils.createCharacterPool('session1', ['😀', '😃']);
        expect(pool.sessionId).toBe('session1');
        expect(pool.availableEmojis).toEqual(['😀', '😃']);
    });

    test('should validate positions correctly', () => {
        expect(ModelUtils.isValidPosition(10, 20)).toBe(true);
        expect(ModelUtils.isValidPosition(0, 0)).toBe(true);
        expect(ModelUtils.isValidPosition(-10, 20)).toBe(true); // Negative is valid, will be clamped
        expect(ModelUtils.isValidPosition(NaN, 20)).toBe(false);
        expect(ModelUtils.isValidPosition(10, Infinity)).toBe(false);
    });

    test('should clamp positions to bounds', () => {
        const bounds = { width: 800, height: 600 };
        
        expect(ModelUtils.clampPosition(400, 300, bounds)).toEqual({ x: 400, y: 300 });
        expect(ModelUtils.clampPosition(-10, 300, bounds)).toEqual({ x: 0, y: 300 });
        expect(ModelUtils.clampPosition(900, 300, bounds)).toEqual({ x: 800, y: 300 });
        expect(ModelUtils.clampPosition(400, -10, bounds)).toEqual({ x: 400, y: 0 });
        expect(ModelUtils.clampPosition(400, 700, bounds)).toEqual({ x: 400, y: 600 });
    });
});