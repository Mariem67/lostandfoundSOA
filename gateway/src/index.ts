import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import itemRoutes from './routes/items';
import activityRoutes from './routes/activity';
import { setupGraphQL } from './graphql/schema';

const app = express();

app.use(cors());
app.use(express.json());

// REST routes
app.use('/api/auth',     authRoutes);
app.use('/api/items',    itemRoutes);
app.use('/api/activity', activityRoutes);

// health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', endpoints: {
    rest:    ['GET /api/items', 'POST /api/items', 'POST /api/items/:id/claim', 'DELETE /api/items/:id', 'POST /api/auth/register', 'POST /api/auth/login', 'GET /api/activity', 'GET /api/activity/stats'],
    graphql: '/graphql',
  }});
});

const PORT = process.env.PORT || 4000;

async function main() {
  // setup GraphQL (async because Apollo server needs to start)
  await setupGraphQL(app);

  // 404 — must be registered AFTER GraphQL middleware
  app.use((_req, res) => {
    res.status(404).json({ ok: false, message: 'not found' });
  });

  app.listen(PORT, () => {
    console.log(`gateway running on http://localhost:${PORT}`);
    console.log(`REST:    http://localhost:${PORT}/api`);
    console.log(`GraphQL: http://localhost:${PORT}/graphql`);
  });
}

main().catch(console.error);
