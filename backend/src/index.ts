import express from 'express';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import cors from 'cors';
import { config, validateConfig } from './config';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import initializeSocketHandlers from './websocket/socketHandler';

// Routes
import authRoutes from './routes/authRoutes';
import matchRoutes from './routes/matchRoutes';
import locationRoutes from './routes/locationRoutes';
import leaderboardRoutes from './routes/leaderboardRoutes';

// Initialize Express app
const app = express();
const httpServer = createServer(app);

// Initialize Socket.io
const io = new SocketServer(httpServer, {
  cors: {
    origin: config.isDev 
      ? ['http://localhost:3000', 'http://localhost:19006', 'exp://localhost:19000']
      : ['https://your-production-domain.com'],
    methods: ['GET', 'POST'],
    credentials: true,
  },
  pingTimeout: 60000,
  pingInterval: 25000,
});

// Middleware
app.use(cors({
  origin: config.isDev ? '*' : 'https://your-production-domain.com',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging in development
if (config.isDev) {
  app.use((req, res, next) => {
    console.log(`📨 ${req.method} ${req.path}`);
    next();
  });
}

// Health check
app.get('/health', (_, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/leaderboard', leaderboardRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Initialize WebSocket handlers
initializeSocketHandlers(io);

// Start server
const startServer = async () => {
  try {
    // Validate configuration
    validateConfig();

    httpServer.listen(config.port, () => {
      console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   🌍 GeoGuessr API Server                                  ║
║                                                            ║
║   Server running on port ${config.port.toString().padEnd(29)}║
║   Environment: ${config.nodeEnv.padEnd(40)}║
║   WebSocket: enabled                                       ║
║                                                            ║
║   Endpoints:                                               ║
║   • POST   /api/auth/register                              ║
║   • POST   /api/auth/login                                 ║
║   • GET    /api/auth/me                                    ║
║   • GET    /api/locations/random                           ║
║   • POST   /api/matches/create                             ║
║   • GET    /api/leaderboard                                ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  httpServer.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully...');
  httpServer.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

startServer();

export { app, httpServer, io };
