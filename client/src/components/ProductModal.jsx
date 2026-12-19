import { useEffect } from 'react';
import { Bookmark, Check, ExternalLink, Star, X } from 'lucide-react';
import { CategoryIcon } from './CategoryIcon.jsx';

export function ProductModal({ product, saved, onToggleSave, onClose }) {
  useEffect(() => {
    if (!product) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const discount =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
      >
        <div
          className={`relative flex h-44 flex-col justify-between bg-gradient-to-br ${product.accent} p-6 text-white`}
        >
          <div className="flex items-start justify-between">
            <span className="inline-flex items-center rounded-full bg-white/20 px-3 py-1 text-xs font-medium backdrop-blur-sm">
              {product.badge}
            </span>
            <button
              type="button"
              aria-label="Close modal"
              onClick={onClose}
              className="rounded-full bg-white/20 p-2 text-white transition hover:bg-white/30"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex items-end justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-white/15 p-3 backdrop-blur-sm">
                <CategoryIcon category={product.category} className="h-8 w-8 text-white" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-white/80">
                  {product.brand}
                </p>
                <p className="text-sm font-medium text-white">{product.tag}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold">${product.price}</p>
              {discount > 0 && (
                <p className="text-xs text-white/80">
                  Save {discount}% off ${product.originalPrice}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2
                id="product-modal-title"
                className="text-xl font-bold text-slate-900 sm:text-2xl"
              >
                {product.name}
              </h2>
              <div className="mt-1.5 flex items-center gap-2 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {product.rating.toFixed(1)}
                </span>
                <span>•</span>
                <span>{product.reviews.toLocaleString()} reviews</span>
                <span>•</span>
                <span className="font-medium text-emerald-600">In Stock</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onToggleSave(product.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                saved
                  ? 'border-amber-300 bg-amber-50 text-amber-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Bookmark className="h-4 w-4" fill={saved ? 'currentColor' : 'none'} />
              {saved ? 'Saved' : 'Save'}
            </button>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600">{product.description}</p>

          <div className="mt-6">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Key Highlights
            </h3>
            <ul className="mt-3 space-y-2">
              {product.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <span className="mt-0.5 rounded-full bg-emerald-100 p-0.5 text-emerald-700">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Compare Prices
            </h3>
            <div className="mt-3 space-y-2.5">
              {product.offers.map((offer, idx) => (
                <a
                  key={offer.store}
                  href={offer.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`flex items-center justify-between rounded-2xl border p-4 transition ${
                    idx === 0
                      ? 'border-indigo-200 bg-indigo-50/70 hover:bg-indigo-50'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">{offer.store}</span>
                      {idx === 0 && (
                        <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
                          Best Price
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">Check live availability</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-bold text-slate-900">${offer.price}</span>
                    <ExternalLink className="h-4 w-4 text-slate-500" />
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
