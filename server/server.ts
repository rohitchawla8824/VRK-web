import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import enquiriesRouter from './routes/enquiries.js';

const app = express();
const port = Number(process.env.PORT) || 5000;
const currentDirectory = dirname(fileURLToPath(import.meta.url));
const distDirectory = resolve(currentDirectory, '../../dist');

app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '16kb' }));
app.use('/api/enquiries', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many enquiries. Please try again later.' },
}));

app.get('/api/health', (_request, response) => {
  const databaseReady = mongoose.connection.readyState === 1;
  response.status(databaseReady ? 200 : 503).json({ status: databaseReady ? 'ok' : 'database-not-connected' });
});
app.use('/api/enquiries', enquiriesRouter);
app.use('/api', (_request, response) => response.status(404).json({ message: 'API route not found.' }));

app.use(express.static(distDirectory, { maxAge: '1h', index: 'index.html' }));
app.get('*path', (_request, response, next) => {
  response.sendFile(resolve(distDirectory, 'index.html'), (error) => {
    if (error) next(error);
  });
});

app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  console.error('Request failed:', error instanceof Error ? error.message : 'unknown error');
  if (response.headersSent) return;
  response.status(500).json({ message: 'Something went wrong. Please try again.' });
});

app.listen(port, () => console.log(`VRK server ready at http://localhost:${port}`));

if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('MongoDB connected.'))
    .catch((error: unknown) => console.error('MongoDB connection failed:', error instanceof Error ? error.message : 'unknown error'));
} else {
  console.warn('MongoDB is not configured. Add MONGODB_URI to .env to enable enquiry storage.');
}
