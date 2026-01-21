# 🌍 GeoGuessr Mobile Game

A multiplayer GeoGuessr-style mobile game built with React Native (Expo) and Node.js. Players compete in real-time duels by guessing locations from Google Street View.

## 🎮 Features

- **Street View Integration** - Explore random locations with Google Street View
- **Real-time Multiplayer** - Compete in 1vs1 duels via WebSockets
- **ELO Ranking System** - Competitive matchmaking based on skill level
- **Global Leaderboard** - See top players worldwide
- **5-Round Matches** - Each match consists of 5 rounds with 120 seconds per round
- **Scoring System** - 0-5000 points per round based on guess accuracy

## 📱 Tech Stack

| Layer | Technology |
|-------|------------|
| **Mobile** | React Native / Expo |
| **Styling** | Native StyleSheet (Dark Theme) |
| **State** | Zustand |
| **Backend** | Node.js / Express |
| **Real-time** | Socket.io |
| **Database** | Supabase (PostgreSQL) |
| **Maps** | Google Maps Platform |

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Google Maps API key with Street View API enabled
- Supabase project

### Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your credentials

# Start development server
npm run dev
```

### Mobile Setup

```bash
# Navigate to mobile
cd mobile

# Install dependencies
npm install

# Start Expo
npx expo start
```

### Database Setup

1. Go to your Supabase project SQL Editor
2. Run the migration script: `database/migrations/001_init.sql`
3. Run the seed data: `database/seeds/locations.sql`

## 🔑 Environment Variables

### Backend (.env)

```env
PORT=5000
NODE_ENV=development

# Google Maps
GOOGLE_MAPS_API_KEY=your_google_maps_api_key

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# JWT
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

## 📂 Project Structure

```text
geo-guesser-game/
├── backend/                 # Node.js API Server
│   ├── src/
│   │   ├── config/         # Configuration
│   │   ├── middleware/     # Auth, Error handling
│   │   ├── routes/         # API endpoints
│   │   ├── services/       # Business logic
│   │   ├── websocket/      # Socket.io handlers
│   │   └── index.ts        # Entry point
│   └── package.json
│
├── mobile/                  # React Native App
│   ├── src/
│   │   ├── components/     # Reusable UI
│   │   ├── screens/        # App screens
│   │   ├── hooks/          # Custom hooks
│   │   ├── store/          # Zustand stores
│   │   ├── services/       # API client
│   │   ├── navigation/     # React Navigation
│   │   ├── types/          # TypeScript types
│   │   └── utils/          # Helpers
│   ├── App.tsx
│   └── package.json
│
├── database/               # Supabase
│   ├── migrations/         # Schema SQL
│   └── seeds/             # Sample data
│
└── docs/                   # Documentation
    └── API.md             # API reference
```

## 🎯 Game Mechanics

### Scoring Formula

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

### ELO Rating

- Starting rating: 1200
- K-factor: 32
- Rating changes based on opponent strength

## 📡 API Endpoints

See full documentation in [docs/API.md](docs/API.md)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get profile |
| GET | `/api/locations/random` | Random location |
| POST | `/api/matches/create` | Start match |
| GET | `/api/leaderboard` | Top players |

## 🔌 WebSocket Events

| Event | Description |
|-------|-------------|
| `match:join` | Join match room |
| `round:location` | Round started with location |
| `guess:submit` | Submit guess |
| `round:complete` | Round results |
| `match:complete` | Match finished |

## 🚀 Deployment

### Backend (Render)

1. Connect your repository to [Render](https://render.com).
2. Create a "Web Service" using the `render.yaml` blueprint.
3. Configure the following environment variables:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `GOOGLE_MAPS_API_KEY`

### Mobile (EAS)

1. Install EAS CLI: `npm install -g eas-cli`
2. Login to Expo: `eas login`
3. Configure build: `eas build:configure`
4. Build for Android/iOS: `eas build --platform all`

## 🛠️ Development

### Running Tests

```bash
# Backend tests
cd backend && npm test
```

### Building for Production

```bash
# Backend
cd backend && npm run build

# Mobile
cd mobile && eas build
```

## 📄 License

MIT License - see LICENSE file

## 👨‍💻 Author

Built with ❤️ by AIDevelo.ai
