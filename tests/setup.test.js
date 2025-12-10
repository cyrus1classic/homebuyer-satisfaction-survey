// Basic setup test to verify Jest and fast-check are working

describe('Test Setup', () => {
    test('Jest is working correctly', () => {
        expect(true).toBe(true);
    });

    test('fast-check is available globally', () => {
        expect(fc).toBeDefined();
        expect(typeof fc.integer).toBe('function');
    });

    test('fast-check can generate integers', () => {
        const result = fc.sample(fc.integer(), 1);
        expect(Array.isArray(result)).toBe(true);
        expect(result.length).toBe(1);
        expect(typeof result[0]).toBe('number');
    });
});