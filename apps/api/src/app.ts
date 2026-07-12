import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { trafficRouter } from './routes/traffic.routes';
import { errorHandler } from './middleware/errorHandler';

const app = express();

const allowedOrigins = [process.env.WEB_ORIGIN, 'http://localhost:5173'].filter(
  (origin): origin is string => Boolean(origin),
);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/traffic', trafficRouter);

app.use(errorHandler);

export default app;
