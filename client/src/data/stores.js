export const STORES = [
  {
    id: 'blinkit',
    name: 'Blinkit',
    shortName: 'Blinkit',
    category: 'Quick Commerce',
    color: '#F8CB46',
    textColor: '#111827',
    eta: '10 mins',
    defaultSelected: true,
    buildSearchUrl: (query) =>
      `https://blinkit.com/s/?q=${encodeURIComponent(query)}`,
  },
  {
    id: 'bigbasket',
    name: 'BigBasket',
    shortName: 'BigBasket',
    category: 'Quick Commerce',
    color: '#689F38',
    textColor: '#FFFFFF',
    eta: '15–60 mins',
    defaultSelected: true,
    buildSearchUrl: (query) =>
      `https://www.bigbasket.com/ps/?q=${encodeURIComponent(query)}`,
  },
  {
    id: 'zepto',
    name: 'Zepto',
    shortName: 'Zepto',
    category: 'Quick Commerce',
    color: '#4B0082',
    textColor: '#FFFFFF',
    eta: '10 mins',
    defaultSelected: true,
    buildSearchUrl: (query) =>
      `https://www.zeptonow.com/search?query=${encodeURIComponent(query)}`,
  },
  {
    id: 'instamart',
    name: 'Swiggy Instamart',
    shortName: 'Instamart',
    category: 'Quick Commerce',
    color: '#FC8019',
    textColor: '#FFFFFF',
    eta: '12 mins',
    defaultSelected: false,
    buildSearchUrl: (query) =>
      `https://www.swiggy.com/instamart/search?custom_back=true&query=${encodeURIComponent(query)}`,
  },
  {
    id: 'jiomart',
    name: 'JioMart',
    shortName: 'JioMart',
    category: 'Grocery',
    color: '#0078AD',
    textColor: '#FFFFFF',
    eta: 'Same day',
    defaultSelected: false,
    buildSearchUrl: (query) =>
      `https://www.jiomart.com/search/${encodeURIComponent(query)}`,
  },
  {
    id: 'amazon',
    name: 'Amazon India',
    shortName: 'Amazon',
    category: 'Marketplace',
    color: '#FF9900',
    textColor: '#111827',
    eta: '1–2 days',
    defaultSelected: false,
    buildSearchUrl: (query) =>
      `https://www.amazon.in/s?k=${encodeURIComponent(query)}`,
  },
  {
    id: 'flipkart',
    name: 'Flipkart',
    shortName: 'Flipkart',
    category: 'Marketplace',
    color: '#2874F0',
    textColor: '#FFFFFF',
    eta: '1–2 days',
    defaultSelected: false,
    buildSearchUrl: (query) =>
      `https://www.flipkart.com/search?q=${encodeURIComponent(query)}`,
  },
  {
    id: 'myntra',
    name: 'Myntra',
    shortName: 'Myntra',
    category: 'Fashion',
    color: '#FF3F6C',
    textColor: '#FFFFFF',
    eta: '2–4 days',
    defaultSelected: false,
    buildSearchUrl: (query) =>
      `https://www.myntra.com/${encodeURIComponent(query.trim().replace(/\s+/g, '-'))}`,
  },
  {
    id: 'meesho',
    name: 'Meesho',
    shortName: 'Meesho',
    category: 'Value Shopping',
    color: '#9F2089',
    textColor: '#FFFFFF',
    eta: '3–5 days',
    defaultSelected: false,
    buildSearchUrl: (query) =>
      `https://www.meesho.com/search?q=${encodeURIComponent(query)}`,
  },
];

export function buildTabs(query, storeIds) {
  const clean = query.trim();
  return STORES.filter((s) => storeIds.includes(s.id)).map((s) => ({
    storeId: s.id,
    storeName: s.name,
    shortName: s.shortName,
    category: s.category,
    color: s.color,
    textColor: s.textColor,
    eta: s.eta,
    url: s.buildSearchUrl(clean),
  }));
}
