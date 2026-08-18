import express from 'express';
import cors from 'cors';
import routes from './routes/index.js';
import { optionalAuth } from './middleware/auth.js';
import { UPLOADS_DIR } from './middleware/upload.js';
import { connectDB } from './data/db.js';

const app = express();
const PORT = Number(process.env.PORT) || 5001;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '2mb' }));

app.use('/api/uploads', express.static(UPLOADS_DIR));
app.use('/api', optionalAuth, routes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error', details: err.message });
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Rajasthani Cinema Association API running at http://localhost:${PORT}/api`);
  });
});
