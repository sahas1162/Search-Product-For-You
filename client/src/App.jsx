import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  ExternalLink,
  Layers,
  Search,
  ShoppingBag,
  Store,
  Trophy,
  X,
} from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { buildTabs, STORES } from './data/stores.js';
import { openStoreUrl } from './lib/openUrl.js';

const SELECTED_STORES_KEY = 'spfy_multitab_stores';
const RECENT_KEY = 'spfy_recent_searches';

const QUICK_SEARCHES = [
  'Amul Milk',
  'Amul Butter 500g',
  'Maggi 12 Pack',
  'Aashirvaad Atta 5kg',
  'Sunflower Oil 1L',
  'Headphones',
];

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const isNative = Capacitor.isNativePlatform();
  const [selectedIds, setSelectedIds] = useState(() => {
    const saved = readJson(SELECTED_STORES_KEY, ['blinkit', 'bigbasket', 'zepto']);
    const valid = saved.filter((id) => STORES.some((s) => s.id === id));
    return valid.length > 0
      ? valid
      : STORES.filter((s) => s.defaultSelected).map((s) => s.id);
  });
  const [recent, setRecent] = useState(() => readJson(RECENT_KEY, []));

  const [view, setView] = useState('search'); // 'search' | 'apps'
  const [query, setQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [activeTabId, setActiveTabId] = useState('');
  const [prices, setPrices] = useState({}); // { [storeId]: string }
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(SELECTED_STORES_KEY, JSON.stringify(selectedIds));
    } catch {
      // ignore
    }
  }, [selectedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
    } catch {
      // ignore
    }
  }, [recent]);

  const tabs = useMemo(
    () => (activeQuery ? buildTabs(activeQuery, selectedIds) : []),
    [activeQuery, selectedIds]
  );

  const activeTab = useMemo(
    () => tabs.find((t) => t.storeId === activeTabId) || tabs[0] || null,
    [tabs, activeTabId]
  );

  const winnerInfo = useMemo(() => {
    const valid = tabs
      .map((t) => ({ tab: t, price: Number(prices[t.storeId]) }))
      .filter((entry) => Number.isFinite(entry.price) && entry.price > 0)
      .sort((a, b) => a.price - b.price);

    if (valid.length === 0) return null;
    const lowest = valid[0];
    const highest = valid[valid.length - 1];
    return {
      tab: lowest.tab,
      price: lowest.price,
      savings: valid.length > 1 ? highest.price - lowest.price : 0,
    };
  }, [tabs, prices]);

  function launchSearch(term = query) {
    const clean = term.trim();
    if (!clean) {
      setError('Enter a product name to search.');
      return;
    }
    if (selectedIds.length === 0) {
      setError('Select at least one platform.');
      return;
    }
    setError('');
    setActiveQuery(clean);
    setActiveTabId(selectedIds[0]);
    setPrices({});
    setView('search');
    setRecent((prev) =>
      [clean, ...prev.filter((r) => r.toLowerCase() !== clean.toLowerCase())].slice(0, 8)
    );
  }

  function toggleStore(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function handleSubmit(e) {
    e.preventDefault();
    launchSearch(query);
  }

  function handleQuickSearch(term) {
    setQuery(term);
    launchSearch(term);
  }

  function handleOpenTab(tab) {
    setActiveTabId(tab.storeId);
    openStoreUrl(tab.url, tab.color);
  }

  function handleOpenAll() {
    tabs.forEach((tab, idx) => {
      if (isNative) {
        if (idx === 0) openStoreUrl(tab.url, tab.color);
      } else {
        window.open(tab.url, '_blank', 'noopener,noreferrer');
      }
    });
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-24 text-slate-900 sm:pb-10">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-indigo-600 text-white shadow-sm">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-bold leading-tight sm:text-base">
                Search Product For You
              </h1>
              <p className="text-[11px] text-slate-500">
                {isNative
                  ? 'Android Custom Tabs • Works offline'
                  : 'One search across all selected apps'}
              </p>
            </div>
          </div>

          <nav className="hidden items-center gap-1.5 sm:flex">
            <button
              type="button"
              onClick={() => setView('search')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                view === 'search'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Layers className="h-4 w-4" />
              Search
            </button>
            <button
              type="button"
              onClick={() => setView('apps')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                view === 'apps'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Store className="h-4 w-4" />
              Apps ({selectedIds.length})
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-5 sm:px-6">
        {view === 'search' ? (
          <>
            {/* Search Card */}
            <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-5 text-white shadow-lg sm:p-6">
              <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search once for Blinkit, BigBasket, Zepto & more..."
                    className="w-full rounded-2xl bg-white py-3.5 pl-12 pr-10 text-sm text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-400"
                  />
                  {query && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
                >
                  <Layers className="h-4 w-4" />
                  Search {selectedIds.length} Apps
                </button>
              </form>

              {/* Selected Apps Strip */}
              <div className="no-scrollbar mt-4 flex items-center gap-2 overflow-x-auto pb-1">
                {STORES.map((store) => {
                  const active = selectedIds.includes(store.id);
                  return (
                    <button
                      key={store.id}
                      type="button"
                      onClick={() => toggleStore(store.id)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? 'border-white/80 bg-white text-slate-900 shadow-sm'
                          : 'border-white/20 bg-white/10 text-slate-200 hover:bg-white/20'
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: store.color }}
                      />
                      {store.shortName}
                      {active && <Check className="h-3.5 w-3.5 text-emerald-600" />}
                    </button>
                  );
                })}
              </div>

              {/* Recent / Quick Searches */}
              <div className="no-scrollbar mt-3 flex items-center gap-2 overflow-x-auto pb-0.5">
                {recent.length > 0 ? (
                  <>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs text-slate-400">
                      <Clock className="h-3 w-3" />
                      Recent:
                    </span>
                    {recent.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => handleQuickSearch(term)}
                        className="shrink-0 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white hover:bg-white/20"
                      >
                        {term}
                      </button>
                    ))}
                  </>
                ) : (
                  <>
                    <span className="shrink-0 text-xs text-slate-400">Try:</span>
                    {QUICK_SEARCHES.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => handleQuickSearch(term)}
                        className="shrink-0 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white hover:bg-white/20"
                      >
                        {term}
                      </button>
                    ))}
                  </>
                )}
              </div>
            </section>

            {error && (
              <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                {error}
              </div>
            )}

            {/* Empty State */}
            {tabs.length === 0 && (
              <section className="mt-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-base font-bold text-slate-900">
                  Zero APIs • 100% Free • Standalone Android App
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Pick any platforms above, search a product once, and tap each tab to open live
                  search results right in{' '}
                  {isNative ? 'an Android Custom Tab' : 'your browser'}.
                </p>
              </section>
            )}

            {/* Multi-Tab Results */}
            {tabs.length > 0 && activeTab && (
              <div className="mt-5 space-y-4">
                {winnerInfo && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-emerald-400 bg-emerald-50 px-4 py-3 shadow-sm">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-slate-950">
                        <Trophy className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                          Lowest Price Found
                        </p>
                        <p className="text-sm font-bold text-slate-900">
                          {winnerInfo.tab.storeName} — ₹{winnerInfo.price}
                          {winnerInfo.savings > 0 && (
                            <span className="ml-2 rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white">
                              Save ₹{winnerInfo.savings}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenTab(winnerInfo.tab)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600"
                    >
                      Open {winnerInfo.tab.shortName}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">
                        Results for “{activeQuery}”
                      </h2>
                      <p className="text-xs text-slate-500">
                        Tap any platform to open its live search
                        {isNative ? ' in-app' : ' tab'}, and jot the ₹ price to spot the winner.
                      </p>
                    </div>
                    {!isNative && (
                      <button
                        type="button"
                        onClick={handleOpenAll}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Open All ({tabs.length})
                      </button>
                    )}
                  </div>

                  <div className="divide-y divide-slate-200">
                    {tabs.map((tab) => {
                      const isWinner = winnerInfo?.tab.storeId === tab.storeId;
                      return (
                        <div
                          key={tab.storeId}
                          className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between ${
                            isWinner ? 'bg-emerald-50/60' : 'bg-white'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold shadow-xs"
                              style={{
                                backgroundColor: tab.color,
                                color: tab.textColor,
                              }}
                            >
                              {tab.shortName.slice(0, 2).toUpperCase()}
                            </span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-bold text-slate-900">
                                  {tab.storeName}
                                </span>
                                {isWinner && (
                                  <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                                    Lowest
                                  </span>
                                )}
                              </div>
                              <p className="truncate text-xs text-slate-500">
                                {tab.category} • {tab.eta}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 sm:justify-end">
                            <label className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-700">
                              <span>₹</span>
                              <input
                                type="number"
                                min="1"
                                step="1"
                                value={prices[tab.storeId] || ''}
                                onChange={(e) =>
                                  setPrices((prev) => ({
                                    ...prev,
                                    [tab.storeId]: e.target.value,
                                  }))
                                }
                                placeholder="Price"
                                className="w-16 bg-transparent text-xs font-bold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400"
                              />
                            </label>

                            <button
                              type="button"
                              onClick={() => handleOpenTab(tab)}
                              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                                isWinner
                                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                  : 'bg-slate-900 text-white hover:bg-indigo-600'
                              }`}
                            >
                              Open {tab.shortName}
                              <ExternalLink className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}
          </>
        ) : (
          /* Apps Selector */
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">Select Platforms</h2>
            <p className="mt-1 text-sm text-slate-600">
              Every selected platform appears whenever you search a product.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {STORES.map((store) => {
                const active = selectedIds.includes(store.id);
                return (
                  <button
                    key={store.id}
                    type="button"
                    onClick={() => toggleStore(store.id)}
                    className={`flex items-center justify-between rounded-2xl border p-4 text-left transition ${
                      active
                        ? 'border-emerald-400 bg-emerald-50/70'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold"
                        style={{ backgroundColor: store.color, color: store.textColor }}
                      >
                        {store.shortName.slice(0, 2).toUpperCase()}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{store.name}</p>
                        <p className="text-xs text-slate-500">
                          {store.category} • {store.eta}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                        active
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {active && <Check className="h-4 w-4" />}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setView('search')}
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-600"
              >
                Done ({selectedIds.length} selected)
              </button>
            </div>
          </section>
        )}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md sm:hidden">
        <div className="mx-auto grid max-w-md grid-cols-2 gap-2 px-4 pt-2">
          <button
            type="button"
            onClick={() => setView('search')}
            className={`flex flex-col items-center gap-1 rounded-xl py-1.5 text-xs font-semibold ${
              view === 'search' ? 'text-emerald-600' : 'text-slate-500'
            }`}
          >
            <Layers className="h-5 w-5" />
            Search
          </button>
          <button
            type="button"
            onClick={() => setView('apps')}
            className={`flex flex-col items-center gap-1 rounded-xl py-1.5 text-xs font-semibold ${
              view === 'apps' ? 'text-emerald-600' : 'text-slate-500'
            }`}
          >
            <Store className="h-5 w-5" />
            Apps ({selectedIds.length})
          </button>
        </div>
      </nav>
    </div>
  );
}
