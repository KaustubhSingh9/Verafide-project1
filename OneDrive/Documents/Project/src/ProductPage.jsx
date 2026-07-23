import React, { useState, useMemo, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ShieldCheck,
  ThumbsUp,
  ChevronDown,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import ReviewForm from "./ReviewForm";
import AuthModal from "./AuthModal";
import ProfileMenu from "./ProfileMenu";
import { useAuth } from "./AuthContext";

/**
 * Verafide — Product Page
 * Shares the same token system as Homepage.jsx (see comment block there).
 * Drop VerifiedSeal / RatingStars into shared/ components in the real app
 * to avoid duplicating them across pages.
 */

const FONT_IMPORT = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500;600&display=swap');
  .font-display { font-family: 'Space Grotesk', sans-serif; }
  .font-body { font-family: 'Inter', sans-serif; }
  .font-data { font-family: 'IBM Plex Mono', monospace; }
`;

const API_BASE = "http://localhost:5000/api";
const SERVER_BASE = API_BASE.replace(/\/api$/, "");

function resolveMediaUrl(url) {
  if (!url || /^(https?:|blob:|data:)/i.test(url)) return url;
  return `${SERVER_BASE}${url.startsWith("/") ? "" : "/"}${url}`;
}

function VerifiedSeal({ size = 20 }) {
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

// Full-screen photo viewer with left/right navigation and a scrollable
// filmstrip along the bottom — opened when a review's photo is clicked.
function PhotoLightbox({ photos, startIndex, onClose }) {
  const [index, setIndex] = useState(startIndex);

  React.useEffect(() => {
    function handleKey(e) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight")
        setIndex((i) => Math.min(i + 1, photos.length - 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(i - 1, 0));
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [photos.length, onClose]);

  return (
    <div
      className="fixed inset-0 z-[60] bg-[#0F172A]/90 flex flex-col items-center justify-center p-4"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        aria-label="Close photo viewer"
        className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors"
      >
        <X size={26} />
      </button>

      <div
        className="relative flex items-center justify-center w-full max-w-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {index > 0 && (
          <button
            onClick={() => setIndex((i) => i - 1)}
            aria-label="Previous photo"
            className="absolute left-1 sm:-left-14 text-white/70 hover:text-white transition-colors p-2"
          >
            <ChevronLeft size={30} />
          </button>
        )}

        <img
          src={photos[index]}
          alt={`Review photo ${index + 1} of ${photos.length}`}
          className="max-h-[65vh] max-w-full rounded-lg object-contain"
        />

        {index < photos.length - 1 && (
          <button
            onClick={() => setIndex((i) => i + 1)}
            aria-label="Next photo"
            className="absolute right-1 sm:-right-14 text-white/70 hover:text-white transition-colors p-2"
          >
            <ChevronRight size={30} />
          </button>
        )}
      </div>

      {photos.length > 1 && (
        <div
          className="flex gap-2 mt-5 max-w-full overflow-x-auto px-4 pb-1"
          onClick={(e) => e.stopPropagation()}
        >
          {photos.map((src, i) => (
            <button
              key={src}
              onClick={() => setIndex(i)}
              aria-label={`Go to photo ${i + 1}`}
              className={`shrink-0 w-14 h-14 rounded-md overflow-hidden border-2 transition-opacity ${
                i === index
                  ? "border-white opacity-100"
                  : "border-transparent opacity-50 hover:opacity-80"
              }`}
            >
              <img
                src={src}
                alt={`Thumbnail ${i + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const SORTS = [
  "Most helpful",
  "Highest rating",
  "Lowest rating",
  "Most recent",
];

export default function ProductPage() {
  const { slug } = useParams();

  const [product, setProduct] = useState(null);
  const [productLoading, setProductLoading] = useState(true);
  const [productError, setProductError] = useState(null);

  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  function fetchProduct() {
    setProductLoading(true);
    setProductError(null);
    fetch(`${API_BASE}/products/${slug}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok)
          throw new Error(data.message || "Couldn't load this product.");
        setProduct(data.product);
      })
      .catch((err) => setProductError(err.message))
      .finally(() => setProductLoading(false));
  }

  function fetchReviews() {
    setReviewsLoading(true);
    fetch(`${API_BASE}/reviews?product=${slug}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (res.ok) setReviews(data.reviews || []);
      })
      .finally(() => setReviewsLoading(false));
  }

  // Re-fetch whenever the URL's slug changes (e.g. clicking to a different
  // product without a full page reload).
  useEffect(() => {
    fetchProduct();
    fetchReviews();
  }, [slug]);

  const [sort, setSort] = useState("Most helpful");
  const [sortOpen, setSortOpen] = useState(false);
  const [ratingFilter, setRatingFilter] = useState(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { user: currentUser, login, logout } = useAuth();

  function handleWriteReviewClick() {
    if (currentUser) {
      setShowReviewForm(true);
    } else {
      setShowAuthModal(true);
    }
  }
  const [lightbox, setLightbox] = useState(null); // { photos: string[], index: number } | null
  // Composite key (slug + review id) so upvoting review #1 on this product
  // doesn't also mark review #1 on a different product as upvoted.
  const [upvotedKeys, setUpvotedKeys] = useState(new Set());

  function toggleUpvote(reviewId) {
    const key = `${slug}-${reviewId}`;
    setUpvotedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  const totalRatings = product
    ? Object.values(product.ratingDistribution).reduce((a, b) => a + b, 0)
    : 0;

  const visibleReviews = useMemo(() => {
    let list = [...reviews];
    if (ratingFilter) list = list.filter((r) => r.rating === ratingFilter);
    if (sort === "Most helpful")
      list.sort((a, b) => b.helpfulUpvotes - a.helpfulUpvotes);
    if (sort === "Highest rating") list.sort((a, b) => b.rating - a.rating);
    if (sort === "Lowest rating") list.sort((a, b) => a.rating - b.rating);
    if (sort === "Most recent")
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return list;
  }, [sort, ratingFilter, reviews]);

  function handleReviewSubmitted() {
    // Re-fetch rather than patch state locally — the backend recalculates
    // the product's average rating and review count on every new review,
    // so re-fetching both keeps that in sync instead of us guessing at it.
    fetchProduct();
    fetchReviews();
  }

  if (productLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center font-body text-sm text-[#64748B]">
        Loading product…
      </div>
    );
  }

  if (productError || !product) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center gap-3 font-body">
        <p className="text-sm text-red-600">
          {productError || "Product not found."}
        </p>
        <Link
          to="/"
          className="text-sm font-medium text-[#4F46E5] hover:underline"
        >
          Back to Verafide
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-body text-[#0F172A]">
      <style>{FONT_IMPORT}</style>

      <header className="border-b border-[#E2E8F0] bg-white/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 font-display font-bold text-lg"
          >
            <div className="w-7 h-7 rounded-md bg-[#4F46E5] flex items-center justify-center">
              <ShieldCheck size={16} className="text-white" strokeWidth={2.5} />
            </div>
            Verafide
          </Link>
          <div className="flex items-center gap-4">
            {currentUser ? (
              <ProfileMenu username={currentUser.username} onLogout={logout} />
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="text-sm font-medium text-[#0F172A] hover:text-[#4F46E5] transition-colors"
              >
                Log in
              </button>
            )}
            <button
              onClick={handleWriteReviewClick}
              className="text-sm font-medium bg-[#4F46E5] text-white px-4 py-2 rounded-lg hover:bg-[#3730A3] transition-colors"
            >
              Write a review
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        {/* Product detail hero */}
        <div className="grid md:grid-cols-[280px_1fr] gap-8 bg-white border border-[#E2E8F0] rounded-2xl p-6 md:p-8">
          <div className="aspect-square rounded-xl overflow-hidden bg-[#F8FAFC]">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#64748B] uppercase tracking-wide">
                {product.category}
              </p>
              <h1 className="font-display font-bold text-3xl mt-1">
                {product.name}
              </h1>
              <p className="font-data text-xl font-semibold mt-3">
                ${product.price.toFixed(2)}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end gap-6 mt-6">
              {/* Aggregate score */}
              <div className="flex items-baseline gap-2">
                <span className="font-display font-bold text-5xl leading-none">
                  {product.averageRating}
                </span>
                <div>
                  <RatingStars value={product.averageRating} size={16} />
                  <p className="font-data text-xs text-[#64748B] mt-1">
                    {product.totalReviews.toLocaleString()} reviews
                  </p>
                </div>
              </div>

              {/* Distribution bars */}
              <div className="flex-1 min-w-[220px] space-y-1.5">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = product.ratingDistribution[star] || 0;
                  const pct = totalRatings
                    ? Math.round((count / totalRatings) * 100)
                    : 0;
                  return (
                    <button
                      key={star}
                      onClick={() =>
                        setRatingFilter(ratingFilter === star ? null : star)
                      }
                      className="flex items-center gap-2 w-full group"
                    >
                      <span className="font-data text-xs text-[#64748B] w-3">
                        {star}
                      </span>
                      <div className="flex-1 h-1.5 rounded-full bg-[#E2E8F0] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${ratingFilter === star ? "bg-[#4F46E5]" : "bg-[#F59E0B]"}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="font-data text-xs text-[#64748B] w-9 text-right group-hover:text-[#4F46E5]">
                        {pct}%
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Filter bar */}
        <div className="flex items-center justify-between mt-10 mb-4 flex-wrap gap-3">
          <h2 className="font-display font-semibold text-xl">
            Reviews
            {ratingFilter && (
              <span className="ml-2 text-sm font-body font-medium text-[#4F46E5]">
                · {ratingFilter} star
                <button
                  onClick={() => setRatingFilter(null)}
                  className="ml-1.5 text-[#64748B] hover:text-[#0F172A]"
                >
                  ✕
                </button>
              </span>
            )}
          </h2>

          <div className="relative">
            <button
              onClick={() => setSortOpen(!sortOpen)}
              className="flex items-center gap-2 text-sm font-medium border border-[#E2E8F0] bg-white rounded-lg px-3 py-2 hover:border-[#4F46E5] transition-colors"
            >
              Sort: {sort} <ChevronDown size={14} />
            </button>
            {sortOpen && (
              <div className="absolute right-0 mt-1 w-44 bg-white border border-[#E2E8F0] rounded-lg shadow-lg z-10 overflow-hidden">
                {SORTS.map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setSort(s);
                      setSortOpen(false);
                    }}
                    className={`block w-full text-left text-sm px-3 py-2 hover:bg-[#F8FAFC] ${s === sort ? "text-[#4F46E5] font-medium" : "text-[#334155]"}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Reviews list */}
        <div className="bg-white rounded-xl border border-[#E2E8F0] divide-y divide-[#E2E8F0]">
          {reviewsLoading && (
            <p className="p-8 text-center text-sm text-[#64748B]">
              Loading reviews…
            </p>
          )}
          {!reviewsLoading && visibleReviews.length === 0 && (
            <p className="p-8 text-center text-sm text-[#64748B]">
              No reviews match this filter yet.
            </p>
          )}
          {visibleReviews.map((r) => (
            <div key={r._id} className="p-5 flex gap-4 items-start">
              {r.isVerifiedBuyer ? (
                <VerifiedSeal />
              ) : (
                <div className="w-5 h-5 shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap text-sm">
                  <span className="font-medium">{r.user?.username}</span>
                  <span className="font-data text-[10px] px-1.5 py-0.5 rounded bg-[#EEF2FF] text-[#4F46E5] font-semibold tracking-wide uppercase">
                    {r.user?.reviewerTier}
                  </span>
                  {r.isVerifiedBuyer && (
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-[#059669]">
                      Verified Buyer
                    </span>
                  )}
                  <span className="text-[#94A3B8] text-xs ml-auto font-data">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="mt-1.5">
                  <RatingStars value={r.rating} size={13} />
                </div>
                <p className="text-sm text-[#334155] mt-2 leading-relaxed">
                  {r.body}
                </p>

                {r.photoUrls && r.photoUrls.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {r.photoUrls.map((photoUrl, i) => {
                      const src = resolveMediaUrl(photoUrl);
                      return (
                      <button
                        key={photoUrl}
                        onClick={() =>
                          setLightbox({
                            photos: r.photoUrls.map(resolveMediaUrl),
                            index: i,
                          })
                        }
                        className="w-20 h-20 rounded-lg overflow-hidden border border-[#E2E8F0] hover:opacity-80 hover:ring-2 hover:ring-[#4F46E5] transition-all"
                        aria-label={`Open photo ${i + 1} of ${r.photoUrls.length}`}
                      >
                        <img
                          src={src}
                          alt={`Photo ${i + 1} attached to ${r.user?.username}'s review`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                      );
                    })}
                  </div>
                )}

                <button
                  onClick={() => toggleUpvote(r._id)}
                  className={`flex items-center gap-1.5 text-xs font-medium mt-3 transition-colors ${
                    upvotedKeys.has(`${slug}-${r._id}`)
                      ? "text-[#4F46E5]"
                      : "text-[#64748B] hover:text-[#4F46E5]"
                  }`}
                >
                  <ThumbsUp
                    size={13}
                    fill={
                      upvotedKeys.has(`${slug}-${r._id}`) ? "#4F46E5" : "none"
                    }
                  />{" "}
                  Helpful
                  <span className="font-data">
                    (
                    {r.helpfulUpvotes +
                      (upvotedKeys.has(`${slug}-${r._id}`) ? 1 : 0)}
                    )
                  </span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {showReviewForm && (
        <ReviewForm
          productSlug={product.slug}
          productName={product.name}
          mode="live"
          onClose={() => setShowReviewForm(false)}
          onSubmitted={handleReviewSubmitted}
        />
      )}

      {lightbox && (
        <PhotoLightbox
          photos={lightbox.photos}
          startIndex={lightbox.index}
          onClose={() => setLightbox(null)}
        />
      )}

      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onAuthSuccess={(user) => {
            login(user);
            setShowReviewForm(true); // go straight into writing the review they wanted to write
          }}
        />
      )}
    </div>
  );
}
