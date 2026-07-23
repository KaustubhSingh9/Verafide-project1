import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  TrendingUp,
  ThumbsUp,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";
import AuthModal from "./AuthModal";
import ProfileMenu from "./ProfileMenu";
import { useAuth } from "./AuthContext";

/**
 * Verafide — Homepage
 * Design tokens (mirror these in tailwind.config.js as theme.extend.colors):
 *   ink: #0F172A   muted: #64748B   line: #E2E8F0   surface: #FFFFFF   canvas: #F8FAFC
 *   brand: #4F46E5   brand-deep: #3730A3   verified: #059669   verified-soft: #D1FAE5   rating: #F59E0B
 */

const FONT_IMPORT = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500;600&display=swap');
  .font-display { font-family: 'Space Grotesk', sans-serif; }
  .font-body { font-family: 'Inter', sans-serif; }
  .font-data { font-family: 'IBM Plex Mono', monospace; }
`;

// ---- Verification Seal: the signature motif, reused for every verified mark ----
function VerifiedSeal({ size = 22 }) {
  return (
    <span
      className="inline-flex items-center justify-center shrink-0"
      style={{ transform: "rotate(-8deg)" }}
      title="Verified Buyer"
    >
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
        <circle
          cx="20"
          cy="20"
          r="17"
          fill="#D1FAE5"
          stroke="#059669"
          strokeWidth="1.5"
        />
        {[...Array(12)].map((_, i) => {
          const angle = (i * 30 * Math.PI) / 180;
          const x1 = 20 + Math.cos(angle) * 17;
          const y1 = 20 + Math.sin(angle) * 17;
          const x2 = 20 + Math.cos(angle) * 14.5;
          const y2 = 20 + Math.sin(angle) * 14.5;
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#059669"
              strokeWidth="1.2"
            />
          );
        })}
        <path
          d="M13 20.5L18 25.5L27.5 14.5"
          stroke="#059669"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    </span>
  );
}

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

const API_BASE = "http://localhost:5000/api";

export default function Homepage() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  function handleSearch(e) {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/products?search=${encodeURIComponent(query.trim())}`);
    }
  }
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { user, login, logout } = useAuth();

  const [products, setProducts] = useState([]);
  const [recentReviews, setRecentReviews] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE}/products`)
      .then((res) => res.json())
      .then((data) => setProducts(data.products || []))
      .catch(() => setProducts([]));

    fetch(`${API_BASE}/reviews/recent`)
      .then((res) => res.json())
      .then((data) => setRecentReviews(data.reviews || []))
      .catch(() => setRecentReviews([]));
  }, []);

  // "Trending" isn't a real backend concept yet — just showing the first 4
  // products for now. A real trending endpoint (e.g. sorted by recent
  // review volume) would be a good next backend addition.
  const trendingProducts = products.slice(0, 4);

  // "Write a review" needs *some* product to link to — points at the first
  // loaded product until there's a proper product-picker flow.
  const writeReviewSlug = products[0]?.slug;

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-body text-[#0F172A]">
      <style>{FONT_IMPORT}</style>

      {/* Header */}
      <header className="border-b border-[#E2E8F0] bg-white/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <Link
            to="/"
            className="flex items-center gap-2 font-display font-bold text-lg"
          >
            <div className="w-7 h-7 rounded-md bg-[#4F46E5] flex items-center justify-center">
              <ShieldCheck size={16} className="text-white" strokeWidth={2.5} />
            </div>
            Verafide
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#64748B]">
            <Link
              to="/products"
              className="hover:text-[#0F172A] transition-colors"
            >
              Categories
            </Link>
            <Link
              to="/products?sort=trending"
              className="hover:text-[#0F172A] transition-colors"
            >
              Trending
            </Link>
            <Link
              to="/how-it-works"
              className="hover:text-[#0F172A] transition-colors"
            >
              How verification works
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            {user ? (
              <ProfileMenu username={user.username} onLogout={logout} />
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="text-sm font-medium text-[#0F172A] hover:text-[#4F46E5] transition-colors"
              >
                Log in
              </button>
            )}
            <Link
              to={writeReviewSlug ? `/product/${writeReviewSlug}` : "#"}
              className="text-sm font-medium bg-[#4F46E5] text-white px-4 py-2 rounded-lg hover:bg-[#3730A3] transition-colors"
            >
              Write a review
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-12 text-center">
        <p className="font-data text-xs tracking-widest text-[#059669] uppercase mb-4">
          42,381 verified reviews and counting
        </p>
        <h1 className="font-display font-bold text-4xl md:text-5xl leading-tight max-w-3xl mx-auto">
          Reviews from people who actually bought the thing.
        </h1>
        <p className="text-[#64748B] mt-4 max-w-xl mx-auto">
          Every review here is tied to a receipt, not a promo code. Search a
          product to see what real buyers found out the hard way.
        </p>

        <form
          onSubmit={handleSearch}
          className="mt-8 max-w-xl mx-auto relative"
        >
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#64748B]"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, brands, or categories…"
            className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-[#E2E8F0] bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent text-sm"
          />
        </form>
      </section>

      {/* Trending products */}
      <section className="max-w-6xl mx-auto px-6 pb-16">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <TrendingUp size={18} className="text-[#4F46E5]" />
            <h2 className="font-display font-semibold text-xl">
              Trending this week
            </h2>
          </div>
          <Link
            to="/products?sort=trending"
            className="text-sm font-medium text-[#4F46E5] flex items-center gap-1 hover:gap-1.5 transition-all"
          >
            View all <ArrowUpRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {trendingProducts.map((p) => (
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
      </section>

      {/* Recent verified reviews feed */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <h2 className="font-display font-semibold text-xl mb-5">
          Recently verified
        </h2>
        <div className="bg-white rounded-xl border border-[#E2E8F0] divide-y divide-[#E2E8F0]">
          {recentReviews.length === 0 && (
            <p className="p-8 text-center text-sm text-[#64748B]">
              No reviews yet — be the first to write one.
            </p>
          )}
          {recentReviews.map((r) => (
            <div
              key={r._id}
              className="p-5 flex gap-4 items-start hover:bg-[#F8FAFC]/60 transition-colors"
            >
              {r.isVerifiedBuyer ? (
                <VerifiedSeal />
              ) : (
                <div className="w-[22px] h-[22px] shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap text-sm">
                  <span className="font-medium">{r.user?.username}</span>
                  <span className="font-data text-[10px] px-1.5 py-0.5 rounded bg-[#EEF2FF] text-[#4F46E5] font-semibold tracking-wide uppercase">
                    {r.user?.reviewerTier}
                  </span>
                  <span className="text-[#64748B]">reviewed</span>
                  <Link
                    to={`/product/${r.product?.slug}`}
                    className="font-medium hover:text-[#4F46E5] transition-colors"
                  >
                    {r.product?.name}
                  </Link>
                </div>
                <div className="flex items-center gap-2 mt-1.5">
                  <RatingStars value={r.rating} size={13} />
                </div>
                <p className="text-sm text-[#334155] mt-2 leading-relaxed">
                  {r.body}
                </p>
                <button className="flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#4F46E5] mt-3 transition-colors">
                  <ThumbsUp size={13} /> Helpful
                  <span className="font-data">({r.helpfulUpvotes})</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onAuthSuccess={(authedUser) => {
            login(authedUser);
            setShowAuthModal(false);
          }}
        />
      )}
    </div>
  );
}
