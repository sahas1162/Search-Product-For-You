import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getPublicStores, getStoreById, STORES } from './data/stores.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'search-product-for-you-api',
    mode: 'multi-tab-launcher',
    stores: STORES.length,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/stores', (_req, res) => {
  res.json({ stores: getPublicStores() });
});

app.get('/api/search-links', (req, res) => {
  const query = String(req.query.q || '').trim();
  const storesParam = String(req.query.stores || '').trim();

  if (!query) {
    return res.status(400).json({ error: 'Please enter a product name to search.' });
  }

  const defaultStoreIds = STORES.filter((s) => s.defaultSelected).map((s) => s.id);
  const storeIds = storesParam
    ? storesParam
        .split(',')
        .map((id) => id.trim().toLowerCase())
        .filter(Boolean)
    : defaultStoreIds;

  const tabs = storeIds
    .map(getStoreById)
    .filter(Boolean)
    .map((store) => ({
      storeId: store.id,
      storeName: store.name,
      shortName: store.shortName,
      category: store.category,
      color: store.color,
      textColor: store.textColor,
      eta: store.eta,
      url: store.buildSearchUrl(query),
    }));

  return res.json({ query, tabs });
});

// Serve built frontend in production (when client/dist exists)
const clientDist = path.resolve(__dirname, '../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.use((req, res, next) => {
    if (req.path.startsWith('/api/')) {
      return next();
    }
    return res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`API server running at http://localhost:${PORT}`);
});
