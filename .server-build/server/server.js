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
const localPortalHttp = configuredPortal?.protocol === 'http:' &&
    ['localhost', '127.0.0.1', '[::1]'].includes(configuredPortal.hostname);
const validPortal = Boolean(configuredPortal &&
    (configuredPortal.protocol === 'https:' || localPortalHttp) &&
    !configuredPortal.username && !configuredPortal.password &&
    configuredPortal.pathname === '/' && !configuredPortal.search && !configuredPortal.hash);
const connectSrc = ["'self'"];
if (validPortal && configuredPortal) {
    connectSrc.push(configuredPortal.origin);
}
app.use(helmet({ contentSecurityPolicy: { directives: { connectSrc } } }));
app.use(express.json({ limit: '16kb' }));
app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' });
});
app.post('/api/enquiries', async (request, response) => {
    if (!validPortal || !configuredPortal) {
        response.status(503).json({ success: false });
        return;
    }
    try {
        const headers = new Headers({ 'Content-Type': 'application/json' });
        const idempotencyKey = request.get('Idempotency-Key');
        if (idempotencyKey)
            headers.set('Idempotency-Key', idempotencyKey);
        const upstream = await fetch(new URL('/api/enquiries', configuredPortal), {
            method: 'POST',
            headers,
            body: JSON.stringify(request.body),
            redirect: 'error',
            signal: AbortSignal.timeout(65_000),
        });
        const contentType = upstream.headers.get('content-type');
        if (contentType)
            response.setHeader('Content-Type', contentType);
        response.status(upstream.status).send(await upstream.text());
    }
    catch (error) {
        console.error('Portal enquiry request failed:', error instanceof Error ? error.message : 'unknown error');
        if (!response.headersSent)
            response.status(502).json({ success: false });
    }
});
app.use('/api', (_request, response) => response.status(404).json({ message: 'API route not found.' }));
app.use(express.static(distDirectory, { maxAge: '1h', index: 'index.html' }));
app.get('*path', (_request, response, next) => {
    response.sendFile(resolve(distDirectory, 'index.html'), (error) => {
        if (error)
            next(error);
    });
});
app.use((error, _request, response, _next) => {
    console.error('Request failed:', error instanceof Error ? error.message : 'unknown error');
    if (response.headersSent)
        return;
    response.status(500).json({ message: 'Something went wrong. Please try again.' });
});
app.listen(port, () => console.log(`VRK server ready at http://localhost:${port}`));
