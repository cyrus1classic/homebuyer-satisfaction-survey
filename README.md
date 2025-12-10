# Emoji Multiplayer Game

A simple 2D multiplayer web game where players select emoji characters and interact in a shared world. The game is accessible via QR code, runs in web browsers on both desktop and mobile devices, and can be hosted for free online.

## Project Structure

```
├── client/                 # Frontend client code
│   ├── js/                # Client-side JavaScript
│   ├── index.html         # Main HTML file
│   └── styles.css         # CSS styles
├── server/                # Backend server code
│   └── index.js          # Main server file
├── shared/               # Shared code between client and server
│   ├── types.js         # Data models and types
│   └── constants.js     # Game constants
├── tests/               # Test files
│   ├── unit/           # Unit tests
│   ├── property/       # Property-based tests
│   └── setup.js        # Test configuration
├── package.json        # Dependencies and scripts
├── vercel.json        # Vercel deployment configuration
└── jest.config.js     # Jest test configuration
```

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

3. **Run tests:**
   ```bash
   npm test
   ```

4. **Run property-based tests:**
   ```bash
   npm run test:pbt
   ```

## Deployment

This project is configured for deployment on Vercel:

1. Connect your repository to Vercel
2. Vercel will automatically detect the configuration from `vercel.json`
3. Environment variables can be set in the Vercel dashboard

## Development Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run all tests once
- `npm run test:watch` - Run tests in watch mode
- `npm run test:pbt` - Run property-based tests only

## Requirements

- Node.js >= 18.0.0
- Modern web browser with WebSocket support

## Features

- Real-time multiplayer gameplay using WebSocket
- QR code access for easy joining
- 50 random emoji character selection
- 2D game world with movement
- Touch controls for mobile devices
- Responsive design for all screen sizes
- Free hosting platform compatible