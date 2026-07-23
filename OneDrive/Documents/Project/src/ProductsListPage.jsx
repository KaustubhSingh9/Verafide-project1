import React, { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ShieldCheck, Search } from "lucide-react";

const FONT_IMPORT = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500;600&display=swap');
  .font-display { font-family: 'Space Grotesk', sans-serif; }
  .font-body { font-family: 'Inter', sans-serif; }
  .font-data { font-family: 'IBM Plex Mono', monospace; }
`;

const API_BASE = "http://localhost:5000/api";

const SORTS = [
  { key: "trending", label: "Trending" },
  { key: "rating", label: "Highest rated" },
  { key: "name", label: "Name (A–Z)" },
];

function RatingStars({ value, size = 14 }) {
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <svg
          key={n}
          width={size}
          height={size}
          viewBox="0 0 20 20"
          fill={n <= Math.round(value) ? "#F59E0B" : "#E2E8F0"}
        >
          <path d="M10 1.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.7l-5.2 2.8 1-5.8L1.6 7.6l5.8-.8L10 1.5z" />
        </svg>
      ))}
    </div>
  );
}

export default function ProductsListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get("category") || "All";
  const activeSort = searchParams.get("sort") || "trending";
  const activeSearch = searchParams.get("search") || "";
  const [searchInput, setSearchInput] = useState(activeSearch);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/products`)
      .then((res) => res.json())
      .then((data) => setProducts(data.products || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const categories = ["All", ...new Set(products.map((p) => p.category))];

  let visible =
    activeCategory === "All"
      ? products
      : products.filter((p) => p.category === activeCategory);

  if (activeSearch) {
    const term = activeSearch.toLowerCase();
    visible = visible.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term),
    );
  }

  visible = [...visible].sort((a, b) => {
    if (activeSort === "rating") return b.averageRating - a.averageRating;
    if (activeSort === "name") return a.name.localeCompare(b.name);
    // "trending" — no real trending signal yet, so this uses review
    // volume as a stand-in for "people are talking about this."
    return b.totalReviews - a.totalReviews;
  });

  function handleSearchSubmit(e) {
    e.preventDefault();
    updateParam("search", searchInput.trim());
  }

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value === "All" || !value) next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-body text-[#0F172A]">
      <style>{FONT_IMPORT}</style>

      <header className="border-b border-[#E2E8F0] bg-white/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center gap-4">
          <Link
            to="/"
            className="flex items-center gap-2 font-display font-bold text-lg"
          >
            <div className="w-7 h-7 rounded-md bg-[#4F46E5] flex items-center justify-center">
              <ShieldCheck size={16} className="text-white" strokeWidth={2.5} />
            </div>
            Verafide
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <h1 className="font-display font-bold text-2xl mb-6">
          {activeSearch ? `Results for "${activeSearch}"` : "All products"}
        </h1>

        <form onSubmit={handleSearchSubmit} className="relative max-w-md mb-6">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]"
          />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search products, brands, or categories…"
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E2E8F0] bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent text-sm"
          />
        </form>

        {/* Category filter pills */}
        <div className="flex flex-wrap gap-2 mb-4">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => updateParam("category", c)}
              className={`text-sm font-medium px-3.5 py-1.5 rounded-full border transition-colors ${
                activeCategory === c
                  ? "bg-[#4F46E5] text-white border-[#4F46E5]"
                  : "bg-white text-[#64748B] border-[#E2E8F0] hover:border-[#4F46E5] hover:text-[#4F46E5]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2 mb-6">
          <span className="text-xs text-[#64748B] font-medium">Sort by</span>
          {SORTS.map((s) => (
            <button
              key={s.key}
              onClick={() => updateParam("sort", s.key)}
              className={`font-data text-xs px-2.5 py-1 rounded-md transition-colors ${
                activeSort === s.key
                  ? "bg-[#EEF2FF] text-[#4F46E5] font-semibold"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {loading && <p className="text-sm text-[#64748B]">Loading products…</p>}

        {!loading && visible.length === 0 && (
          <p className="text-sm text-[#64748B]">
            {activeSearch
              ? `No products match "${activeSearch}".`
              : "No products in this category yet."}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {visible.map((p) => (
            <Link
              key={p._id}
              to={`/product/${p.slug}`}
              className="group bg-white rounded-xl border border-[#E2E8F0] overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="aspect-square bg-[#F8FAFC] overflow-hidden">
                <img
                  src={p.imageUrl}
                  alt={p.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-4">
                <p className="text-xs text-[#64748B] font-medium">
                  {p.category}
                </p>
                <h3 className="font-display font-semibold text-sm mt-1 leading-snug">
                  {p.name}
                </h3>
                <div className="flex items-center gap-2 mt-2">
                  <RatingStars value={p.averageRating} />
                  <span className="font-data text-xs text-[#64748B]">
                    {p.averageRating} ({p.totalReviews})
                  </span>
                </div>
                <p className="font-data text-sm font-semibold mt-2 text-[#0F172A]">
                  ${p.price.toFixed(2)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
