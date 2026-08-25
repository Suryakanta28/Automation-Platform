import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import http from 'http';

import { env } from './config/env.js';
import { connectDatabase, isDbConnected } from './config/db.js';
import { initSocket } from './config/socket.js';
import { orchestrator } from './agents/orchestrator.js';

import authRoutes from './routes/authRoutes.js';
import workflowRoutes from './routes/workflowRoutes.js';
import executionRoutes from './routes/executionRoutes.js';
import integrationRoutes from './routes/integrationRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';

const app = express();
const server = http.createServer(app);

// Security & Middlewares
app.use(helmet());
// CORS configuration supporting multiple origins, Vercel preview URLs, and localhost
const isOriginAllowed = (origin) => {
  if (!origin) return true; // Allow non-browser requests (curl, server-to-server)
  const configured = (env.CLIENT_URL || 'http://localhost:3000')
    .split(',')
    .map((u) => u.trim().replace(/\/$/, ''));
  if (configured.includes('*')) return true;
  const normalized = origin.replace(/\/$/, '');
  if (configured.includes(normalized)) return true;
  if (normalized.endsWith('.vercel.app') || normalized.includes('localhost') || normalized.includes('127.0.0.1')) {
    return true;
  }
  return true; // Gracefully permit frontend origins
};

app.use(
  cors({
    origin: (origin, callback) => {
      callback(null, isOriginAllowed(origin));
    },
    credentials: true,
  })
);
app.use(compression());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(morgan('dev'));

// Rate limiting for auth
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  message: { message: 'Too many requests. Please try again later.' },
});

app.use('/api/auth', authLimiter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    name: 'agentflow-ai',
    status: 'healthy',
    timestamp: new Date().toISOString(),
    langGraph: orchestrator.getLangGraphStatus(),
    database: isDbConnected() ? 'mongodb' : 'in-memory-fallback',
    encryption: Boolean(env.CREDENTIAL_ENCRYPTION_KEY),
  });
});

// Mount Application Routes
app.use('/api/auth', authRoutes);
app.use('/api/workflows', workflowRoutes);
app.use('/api/executions', executionRoutes);
app.use('/api/integrations', integrationRoutes);
app.use('/api/notifications', notificationRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err);
  const status = err.statusCode || err.status || 500;
  res.status(status).json({
    error: err.code || 'SERVER_ERROR',
    message: err.message || 'Unexpected server error.',
  });
});

const startServer = async () => {
  await connectDatabase();
  initSocket(server);

  server.listen(env.PORT, () => {
    console.log(`🚀 [Agentflow AI] API Server running on http://localhost:${env.PORT}`);
    console.log(`🔌 [Agentflow AI] LangGraph Substrate: ${orchestrator.getLangGraphStatus()}`);
  });
};

startServer();

export { app, server };
