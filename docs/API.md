# GeoGuessr API Documentation

## Overview
REST API for the GeoGuessr Mobile Game with real-time multiplayer support via WebSockets.

**Base URL:** `http://localhost:5000/api`  
**WebSocket:** `ws://localhost:5000`

---

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Endpoints

### Auth

#### Register New User
```http
POST /auth/register
```

**Request Body:**
```json
{
  "username": "string (3-50 chars)",
  "email": "string (valid email)",
  "password": "string (min 6 chars)",
  "country": "string (optional)"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "username": "player1",
      "email": "player1@example.com",
      "elo_rating": 1200,
      "total_games": 0,
      "wins": 0,
      "country": "Germany",
      "created_at": "2026-01-21T00:00:00Z"
    },
    "token": "jwt_token"
  }
}
```

---

#### Login
```http
POST /auth/login
```

**Request Body:**
```json
{
  "email": "player1@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": { ... },
    "token": "jwt_token"
  }
}
```

---

#### Get Current User
```http
GET /auth/me
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "username": "player1",
    "email": "player1@example.com",
    "elo_rating": 1350,
    "total_games": 15,
    "wins": 10,
    "winRate": 67,
    "country": "Germany"
  }
}
```

---

### Locations

#### Get Random Location
```http
GET /locations/random
Authorization: Bearer <token>
```

**Query Parameters:**
- `difficulty` (optional): 1-5

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "lat": 48.8584,
    "lng": 2.2945,
    "difficulty": 1,
    "hints": ["Famous tower", "European capital"]
  }
}
```

---

### Matches

#### Create Match
```http
POST /matches/create
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "opponentId": "uuid"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "match_uuid",
    "player1_id": "your_uuid",
    "player2_id": "opponent_uuid",
    "status": "pending",
    "player1_score": 0,
    "player2_score": 0
  }
}
```

---

#### Start Match
```http
POST /matches/:id/start
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "matchId": "uuid",
    "rounds": [
      { "roundNumber": 1, "locationId": "uuid" },
      { "roundNumber": 2, "locationId": "uuid" },
      ...
    ]
  }
}
```

---

#### Submit Guess
```http
POST /matches/:id/guess
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "roundNumber": 1,
  "lat": 48.86,
  "lng": 2.30
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "distance": 1.45,
    "score": 4850,
    "actualLocation": {
      "lat": 48.8584,
      "lng": 2.2945
    }
  }
}
```

---

### Leaderboard

#### Get Top Players
```http
GET /leaderboard
```

**Query Parameters:**
- `limit` (optional): 1-500, default 100

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "rank": 1,
      "id": "uuid",
      "username": "GeoMaster",
      "elo_rating": 2100,
      "total_games": 150,
      "wins": 120,
      "win_rate": 80,
      "country": "Sweden"
    },
    ...
  ]
}
```

---

## WebSocket Events

### Client → Server

| Event | Payload | Description |
|-------|---------|-------------|
| `match:join` | `{ matchId: string }` | Join a match room |
| `round:start` | `{ matchId: string, roundNumber: number }` | Start a round |
| `guess:submit` | `{ matchId: string, roundNumber: number, lat: number, lng: number }` | Submit guess |
| `match:leave` | `{ matchId: string }` | Leave a match |
| `chat:message` | `{ matchId: string, message: string }` | Send chat message |

### Server → Client

| Event | Payload | Description |
|-------|---------|-------------|
| `match:joined` | `{ matchId: string, isPlayer1: boolean }` | Successfully joined |
| `match:ready` | `{ message: string }` | Both players ready |
| `opponent:joined` | `{ username: string }` | Opponent joined room |
| `round:location` | `{ roundNumber, locationId, lat, lng, timeLimit }` | Round started |
| `guess:result` | `{ distance: number, score: number }` | Your guess result |
| `opponent:guessed` | `{ username: string }` | Opponent submitted guess |
| `round:complete` | `{ roundNumber, actualLocation, player1, player2, totalScores }` | Round finished |
| `match:complete` | `{ winnerId, player1FinalScore, player2FinalScore }` | Match finished |
| `opponent:disconnected` | `{ username: string }` | Opponent left |
| `error` | `{ message: string }` | Error occurred |

---

## Scoring Formula

```javascript
function calculateScore(distanceKm) {
  const maxDistance = 20000; // km
  if (distanceKm === 0) return 5000;
  const percentage = Math.max(0, 1 - distanceKm / maxDistance);
  return Math.round(Math.pow(percentage, 1.5) * 5000);
}
```

| Distance | Points |
|----------|--------|
| 0 km | 5000 |
| 10 km | ~2650 |
| 100 km | ~1100 |
| 1000 km | ~250 |
| 5000+ km | ~0 |

---

## Error Responses

All errors follow this format:
```json
{
  "success": false,
  "error": "Error message",
  "stack": "Stack trace (development only)"
}
```

| Status | Meaning |
|--------|---------|
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Invalid/missing token |
| 403 | Forbidden - Not allowed |
| 404 | Not Found |
| 500 | Server Error |
