import { getStoreById } from '../data/stores.js';
import { getRecordKey, normalizeProductKey, readDb } from '../lib/store.js';

/**
 * Free, real price comparison backed by user-recorded prices in server/data/prices-db.json.
 * Every store also provides a direct live search URL (or the exact saved product URL).
 */
export function compareProductAcrossStores({ query, storeIds, pincode = '' }) {
  const cleanQuery = query.trim();
  const cleanPin = String(pincode || '').trim();
  const selectedStores = storeIds.map(getStoreById).filter(Boolean);

  if (selectedStores.length === 0) {
    return {
      query: cleanQuery,
      pincode: cleanPin,
      recordKey: getRecordKey(cleanQuery, cleanPin),
      unit: '',
      offers: [],
      lowestOffer: null,
      maxSavings: 0,
      recordedCount: 0,
    };
  }

  const db = readDb();
  const exactKey = getRecordKey(cleanQuery, cleanPin);
  const fallbackKey = normalizeProductKey(cleanQuery);
  const record = db.products[exactKey] || (cleanPin ? db.products[fallbackKey] : null) || null;

  const offers = selectedStores.map((store) => {
    const searchUrl = store.buildSearchUrl(cleanQuery);
    const saved = record?.entries?.[store.id] || null;
    const url = saved?.productUrl || searchUrl;

    return {
      storeId: store.id,
      storeName: store.name,
      shortName: store.shortName,
      color: store.color,
      textColor: store.textColor,
      eta: store.eta,
      price: saved ? saved.price : null,
      mrp: saved ? saved.mrp : null,
      updatedAt: saved ? saved.updatedAt : null,
      productUrl: saved?.productUrl || '',
      searchUrl,
      url,
      isExactLink: Boolean(saved?.productUrl),
      priceSource: saved ? 'user' : 'unrecorded',
    };
  });

  const pricedOffers = offers
    .filter((o) => typeof o.price === 'number')
    .sort((a, b) => a.price - b.price);

  const unpricedOffers = offers.filter((o) => typeof o.price !== 'number');
  const sortedOffers = [...pricedOffers, ...unpricedOffers];

  const lowestOffer = pricedOffers[0] || null;
  const highestPrice = pricedOffers.length > 1 ? pricedOffers[pricedOffers.length - 1].price : null;
  const maxSavings =
    lowestOffer && typeof highestPrice === 'number' ? highestPrice - lowestOffer.price : 0;

  return {
    query: record?.name || cleanQuery,
    pincode: cleanPin,
    recordKey: record?.key || exactKey,
    unit: record?.unit || '',
    offers: sortedOffers,
    lowestOffer,
    maxSavings,
    recordedCount: pricedOffers.length,
  };
}
