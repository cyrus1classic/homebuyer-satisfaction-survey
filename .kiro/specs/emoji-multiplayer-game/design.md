# Design Document

## Overview

The Emoji Multiplayer Game is a real-time 2D web-based multiplayer experience where players select emoji characters and interact in a shared virtual world. The system uses a client-server architecture with WebSocket communication for real-time updates, HTML5 Canvas for 2D rendering, and is designed to be hosted on free platforms like Vercel or Netlify.

## Architecture

### High-Level Architecture

```
[QR Code] → [Character Selection] → [Game World]
     ↓              ↓                    ↓
[Client Browser] ←→ [WebSocket Server] ←→ [Game State Manager]
```

### Component Architecture

- **Frontend Client**: HTML5 Canvas-based game client with responsive design
- **WebSocket Server**: Real-time communication layer using Socket.io
- **Game State Manager**: Server-side game logic and state synchronization
- **Character Pool Manager**: Handles emoji selection and availability
- **Hosting Platform**: Vercel with serverless functions for WebSocket handling

## Components and Interfaces

### Frontend Components

#### 1. QR Code Landing Page
- **Purpose**: Entry point that generates and displays QR codes
- **Interface**: 
  - `generateGameSession()`: Creates unique session ID
  - `displayQRCode(sessionId)`: Renders QR code for session
  - `redirectToCharacterSelection()`: Navigation handler

#### 2. Character Selection Screen
- **Purpose**: Displays 50 random emojis for player selection
- **Interface**:
  - `generateRandomEmojis()`: Returns array of 50 random emojis
  - `selectCharacter(emoji)`: Handles character selection
  - `checkAvailability(emoji)`: Validates character availability
  - `proceedToGame()`: Transitions to game world

#### 3. Game Canvas Renderer
- **Purpose**: 2D rendering engine for the game world
- **Interface**:
  - `initializeCanvas()`: Sets up HTML5 Canvas
  - `renderPlayer(player)`: Draws player character
  - `renderWorld()`: Draws game world background
  - `updateFrame()`: Main render loop

#### 4. Input Controller
- **Purpose**: Handles both touch and keyboard/mouse input
- **Interface**:
  - `initializeTouchControls()`: Sets up mobile controls
  - `initializeKeyboardControls()`: Sets up desktop controls
  - `handleMovement(direction)`: Processes movement input
  - `detectDeviceType()`: Determines control scheme

### Backend Components

#### 1. WebSocket Server
- **Purpose**: Real-time communication hub
- **Interface**:
  - `handleConnection(socket)`: Manages new connections
  - `broadcastUpdate(data)`: Sends updates to all clients
  - `handleDisconnection(socket)`: Cleanup on disconnect

#### 2. Game Session Manager
- **Purpose**: Manages game sessions and player state
- **Interface**:
  - `createSession(sessionId)`: Initializes new game session
  - `addPlayer(sessionId, player)`: Adds player to session
  - `updatePlayerPosition(playerId, position)`: Updates player location
  - `removePlayer(playerId)`: Handles player departure

#### 3. Character Pool Service
- **Purpose**: Manages emoji character selection and availability
- **Interface**:
  - `getRandomEmojis()`: Returns 50 random emojis
  - `reserveCharacter(sessionId, emoji)`: Marks character as taken
  - `releaseCharacter(sessionId, emoji)`: Frees up character

## Data Models

### Player Model
```javascript
{
  id: string,           // Unique player identifier
  sessionId: string,    // Game session identifier
  character: string,    // Selected emoji character
  position: {
    x: number,          // X coordinate in game world
    y: number           // Y coordinate in game world
  },
  lastUpdate: timestamp // Last activity timestamp
}
```

### Game Session Model
```javascript
{
  id: string,                    // Unique session identifier
  players: Map<string, Player>,  // Active players in session
  worldBounds: {
    width: number,               // World width in pixels
    height: number               // World height in pixels
  },
  createdAt: timestamp,          // Session creation time
  lastActivity: timestamp        // Last player activity
}
```

### Character Pool Model
```javascript
{
  sessionId: string,
  availableEmojis: string[],     // Pool of 50 random emojis
  reservedEmojis: Map<string, string>, // emoji -> playerId mapping
  generatedAt: timestamp
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After reviewing all testable properties from the prework analysis, I identified several areas where properties can be consolidated to eliminate redundancy:

- Properties 3.1 and 3.2 (movement updates and broadcasting) can be combined into a single comprehensive movement property
- Properties 5.1, 5.3, and 5.4 (player visibility) can be consolidated into one visibility management property  
- Properties 2.2 and 2.4 (character assignment and transition) are closely related and can be combined
- Properties 4.2 and 4.4 (touch input and feedback) can be merged into one touch interaction property

### Core Properties

**Property 1: Session URL Uniqueness**
*For any* two QR code generation requests, the generated session URLs should be unique
**Validates: Requirements 1.2**

**Property 2: Session Access Consistency**
*For any* game session URL, all users accessing that URL should join the same game session regardless of access method (QR scan or direct entry)
**Validates: Requirements 1.3, 1.4**

**Property 3: Character Pool Size Consistency**
*For any* character selection screen access, exactly 50 emoji characters should be displayed
**Validates: Requirements 2.1**

**Property 4: Character Assignment and Transition**
*For any* character selection, the selected emoji should become the player's avatar and the player should transition to the game world
**Validates: Requirements 2.2, 2.4**

**Property 5: Character Uniqueness Within Session**
*For any* game session, no two players should be able to select the same emoji character
**Validates: Requirements 2.3**

**Property 6: Character Pool Randomness**
*For any* character pool refresh, a new set of 50 randomly selected emojis should be generated
**Validates: Requirements 2.5**

**Property 7: Movement and Broadcasting**
*For any* player movement input, the player's position should update and all other players in the session should receive the position update within 100 milliseconds
**Validates: Requirements 3.1, 3.2, 5.2**

**Property 8: World Boundary Enforcement**
*For any* player position update, the player should remain within the defined world boundaries
**Validates: Requirements 3.3**

**Property 9: Concurrent Movement Handling**
*For any* set of simultaneous player movements, all position updates should be processed without conflicts or data loss
**Validates: Requirements 3.4**

**Property 10: Valid Spawn Positions**
*For any* new player joining the game world, they should spawn at a position within world boundaries and not overlapping with existing players
**Validates: Requirements 3.5**

**Property 11: Touch Input and Feedback**
*For any* touch control interaction, the character should move in the corresponding direction and visual feedback should be provided
**Validates: Requirements 4.2, 4.4**

**Property 12: Orientation Resilience**
*For any* device orientation change, game controls should remain accessible and functional
**Validates: Requirements 4.3**

**Property 13: Player Visibility Management**
*For any* player state change (join, leave, move), all other players should see the correct updated state of that player
**Validates: Requirements 5.1, 5.3, 5.4**

**Property 14: Character Overlap Prevention**
*For any* two players in close proximity, their emoji characters should remain visually distinct and readable
**Validates: Requirements 5.5**

**Property 15: Responsive Scaling**
*For any* screen size change, the game interface should scale appropriately while maintaining functionality
**Validates: Requirements 7.3, 7.5**

**Property 16: Interaction System**
*For any* player interaction attempt, appropriate visual feedback should be provided and the interaction should be broadcast to nearby players
**Validates: Requirements 8.1, 8.2, 8.3**

**Property 17: Concurrent Interaction Handling**
*For any* set of simultaneous player interactions, all interactions should be processed without conflicts
**Validates: Requirements 8.4**

## Error Handling

### Client-Side Error Handling
- **Network Disconnection**: Implement reconnection logic with exponential backoff
- **WebSocket Failures**: Graceful fallback to polling if WebSocket connection fails
- **Canvas Rendering Errors**: Error boundaries to prevent complete application crash
- **Invalid Input**: Input validation and sanitization for all user interactions

### Server-Side Error Handling
- **Session Management**: Automatic cleanup of inactive sessions after timeout
- **Player Disconnection**: Graceful removal of disconnected players from game state
- **Concurrent Access**: Proper locking mechanisms for shared game state
- **Resource Limits**: Graceful degradation when approaching hosting platform limits

### Data Validation
- **Position Bounds**: Validate all position updates against world boundaries
- **Character Selection**: Verify emoji availability before assignment
- **Session Integrity**: Validate session IDs and player authentication

## Testing Strategy

### Dual Testing Approach

The testing strategy employs both unit testing and property-based testing to ensure comprehensive coverage:

- **Unit tests** verify specific examples, edge cases, and integration points
- **Property tests** verify universal properties across all valid inputs
- Together they provide complete coverage: unit tests catch concrete bugs, property tests verify general correctness

### Property-Based Testing Framework

- **Framework**: fast-check for JavaScript property-based testing
- **Configuration**: Minimum 100 iterations per property test
- **Tagging**: Each property test tagged with format: '**Feature: emoji-multiplayer-game, Property {number}: {property_text}**'
- **Implementation**: Each correctness property implemented by a single property-based test

### Unit Testing Approach

Unit tests will focus on:
- Specific examples demonstrating correct behavior
- Edge cases like empty sessions, boundary positions, network failures
- Integration points between client and server components
- Error conditions and recovery scenarios

### Testing Infrastructure

- **Client Testing**: Jest with jsdom for browser environment simulation
- **Server Testing**: Jest with WebSocket mocking for real-time communication testing
- **Integration Testing**: Playwright for end-to-end browser testing
- **Performance Testing**: Load testing for concurrent user scenarios