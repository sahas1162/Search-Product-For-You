import { Bookmark, Star } from 'lucide-react';
import { CategoryIcon } from './CategoryIcon.jsx';

export function ProductCard({ product, saved, onToggleSave, onSelect }) {
  const discount =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  return (
    <article
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(product)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(product);
          }
        }}
        className={`relative flex h-40 cursor-pointer flex-col justify-between bg-gradient-to-br ${product.accent} p-4 text-white`}
      >
        <div className="flex items-start justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-white/20 px-2.5 py-1 text-xs font-medium backdrop-blur-sm">
            {product.badge}
          </span>
          <button
            type="button"
            aria-label={saved ? 'Remove from saved' : 'Save product'}
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(product.id);
            }}
            className={`rounded-full p-2 transition backdrop-blur-sm ${
              saved
                ? 'bg-amber-400 text-slate-900'
                : 'bg-white/20 text-white hover:bg-white/30'
            }`}
          >
            <Bookmark className="h-4 w-4" fill={saved ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="flex items-end justify-between gap-2">
          <div className="rounded-xl bg-white/15 p-2.5 backdrop-blur-sm">
            <CategoryIcon category={product.category} className="h-7 w-7 text-white" />
          </div>
          <span className="text-right text-xs font-medium text-white/90">{product.tag}</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="font-semibold uppercase tracking-wide text-indigo-600">
            {product.brand}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-slate-700">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {product.rating.toFixed(1)}
            <span className="text-slate-400">({product.reviews.toLocaleString()})</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="mt-2 text-left text-base font-semibold leading-snug text-slate-900 transition group-hover:text-indigo-600"
        >
          {product.name}
        </button>

        <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">{product.description}</p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-slate-900">${product.price}</span>
            {discount > 0 && (
              <>
                <span className="text-sm text-slate-400 line-through">
                  ${product.originalPrice}
                </span>
                <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-xs font-semibold text-emerald-700">
                  -{discount}%
                </span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={() => onSelect(product)}
            className="rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600"
          >
            Compare
          </button>
        </div>
      </div>
    </article>
  );
}
