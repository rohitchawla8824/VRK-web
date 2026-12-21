import { config } from 'dotenv';
import express from 'express';
import helmet from 'helmet';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

config({ path: ['.env.local', '.env'] });

const app = express();
const port = Number(process.env.PORT) || 5000;
const currentDirectory = dirname(fileURLToPath(import.meta.url));
const distDirectory = resolve(currentDirectory, '../../dist');

app.disable('x-powered-by');
const configuredPortal = URL.parse(process.env.VITE_PORTAL_API_URL || '');
const connectSrc = ["'self'"];
if (configuredPortal?.protocol === 'https:' ||
    (configuredPortal?.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(configuredPortal.hostname))) {
  connectSrc.push(configuredPortal.origin);
}
app.use(helmet({ contentSecurityPolicy: { directives: { connectSrc } } }));
app.use(express.json({ limit: '16kb' }));

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});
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
