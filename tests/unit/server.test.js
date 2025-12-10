// Basic server setup test

const request = require('supertest');
const express = require('express');
const path = require('path');

// Create a test version of the server
function createTestServer() {
    const app = express();
    
    // Serve static files from client directory
    app.use(express.static(path.join(__dirname, '../../client')));
    
    // Basic route
    app.get('/', (req, res) => {
        res.sendFile(path.join(__dirname, '../../client/index.html'));
    });
    
    return app;
}

describe('Server Setup', () => {
    let app;
    
    beforeEach(() => {
        app = createTestServer();
    });
    
    test('should serve the main HTML file', async () => {
        const response = await request(app).get('/');
        expect(response.status).toBe(200);
        expect(response.type).toBe('text/html');
    });
    
    test('should serve static CSS files', async () => {
        const response = await request(app).get('/styles.css');
        expect(response.status).toBe(200);
        expect(response.type).toBe('text/css');
    });
    
    test('should serve static JS files', async () => {
        const response = await request(app).get('/js/main.js');
        expect(response.status).toBe(200);
        expect(response.type).toBe('application/javascript');
    });
});