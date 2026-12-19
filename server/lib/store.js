import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.resolve(__dirname, '../data/prices-db.json');

function ensureDbDir() {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
}

export function normalizeProductKey(query) {
  return String(query || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

export function readDb() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      return { products: {} };
    }
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed.products === 'object' ? parsed : { products: {} };
  } catch {
    return { products: {} };
  }
}

export function writeDb(db) {
  ensureDbDir();
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

export function getRecordKey(query, pincode = '') {
  const q = normalizeProductKey(query);
  const pin = String(pincode || '').trim();
  return pin ? `${q}::${pin}` : q;
}

export function savePriceEntry({
  query,
  storeId,
  price,
  mrp = null,
  unit = '',
  productUrl = '',
  pincode = '',
}) {
  const cleanQuery = String(query || '').trim();
  const cleanPin = String(pincode || '').trim();
  const key = getRecordKey(cleanQuery, cleanPin);
  const db = readDb();

  if (!db.products[key]) {
    db.products[key] = {
      key,
      name: cleanQuery,
      pincode: cleanPin,
      unit: unit.trim(),
      entries: {},
      updatedAt: new Date().toISOString(),
    };
  }

  const record = db.products[key];
  record.name = record.name || cleanQuery;
  if (unit.trim()) {
    record.unit = unit.trim();
  }
  record.entries[storeId] = {
    price: Number(price),
    mrp: mrp !== null && mrp !== '' && Number(mrp) > 0 ? Number(mrp) : null,
    productUrl: productUrl.trim(),
    updatedAt: new Date().toISOString(),
  };
  record.updatedAt = new Date().toISOString();

  writeDb(db);
  return record;
}

export function deletePriceEntry({ key, storeId }) {
  const db = readDb();
  const record = db.products[key];
  if (!record || !record.entries?.[storeId]) {
    return false;
  }
  delete record.entries[storeId];
  record.updatedAt = new Date().toISOString();
  if (Object.keys(record.entries).length === 0) {
    delete db.products[key];
  }
  writeDb(db);
  return true;
}

export function listTrackedProducts(storeMap) {
  const db = readDb();
  return Object.values(db.products)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .map((record) => {
      const entries = Object.entries(record.entries || {})
        .map(([storeId, data]) => ({
          storeId,
          store: storeMap.get(storeId) || null,
          ...data,
        }))
        .filter((e) => typeof e.price === 'number')
        .sort((a, b) => a.price - b.price);

      const lowest = entries[0] || null;
      return {
        key: record.key,
        name: record.name,
        pincode: record.pincode || '',
        unit: record.unit || '',
        storeCount: entries.length,
        updatedAt: record.updatedAt,
        lowest: lowest
          ? {
              storeId: lowest.storeId,
              storeName: lowest.store?.name || lowest.storeId,
              color: lowest.store?.color || '#0f172a',
              textColor: lowest.store?.textColor || '#ffffff',
              price: lowest.price,
              url: lowest.productUrl || lowest.store?.buildSearchUrl(record.name) || '',
            }
          : null,
      };
    });
}
