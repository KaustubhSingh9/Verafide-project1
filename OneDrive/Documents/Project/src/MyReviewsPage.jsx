import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "./AuthContext";

const FONT_IMPORT = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500;600&display=swap');
  .font-display { font-family: 'Space Grotesk', sans-serif; }
  .font-body { font-family: 'Inter', sans-serif; }
  .font-data { font-family: 'IBM Plex Mono', monospace; }
`;

const API_BASE = "http://localhost:5000/api";

function RatingStars({ value, size = 13 }) {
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

export default function MyReviewsPage() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const token = localStorage.getItem("verafide_token");

    fetch(`${API_BASE}/reviews/mine`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.message || "Couldn't load your reviews.");
        }
        setReviews(data.reviews || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-body text-[#0F172A]">
      <style>{FONT_IMPORT}</style>

      <header className="border-b border-[#E2E8F0] bg-white/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center">
          <Link
            to="/"
            className="text-sm font-medium text-[#64748B] hover:text-[#0F172A] transition-colors"
          >
            ← Back to Verafide
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-14">
        <h1 className="font-display font-bold text-2xl mb-6">My Reviews</h1>

        {!user && (
          <p className="text-sm text-[#64748B]">
            You need to be logged in to view this page.{" "}
            <Link to="/" className="text-[#4F46E5] font-medium hover:underline">
              Go log in
            </Link>
            .
          </p>
        )}

        {user && loading && (
          <p className="text-sm text-[#64748B]">Loading your reviews…</p>
        )}

        {user && error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        {user && !loading && !error && reviews.length === 0 && (
          <p className="text-sm text-[#64748B]">
            You haven't written any reviews yet.{" "}
            <Link to="/" className="text-[#4F46E5] font-medium hover:underline">
              Find something to review
            </Link>
            .
          </p>
        )}

        {reviews.length > 0 && (
          <div className="bg-white rounded-xl border border-[#E2E8F0] divide-y divide-[#E2E8F0]">
            {reviews.map((r) => (
              <div key={r._id} className="p-5">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <Link
                    to={`/product/${r.product?.slug}`}
                    className="font-medium hover:text-[#4F46E5] transition-colors"
                  >
                    {r.product?.name || "Product"}
                  </Link>
                  <span className="font-data text-xs text-[#94A3B8]">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="mt-1.5">
                  <RatingStars value={r.rating} />
                </div>
                <p className="text-sm text-[#334155] mt-2 leading-relaxed">
                  {r.body}
                </p>
                {r.isVerifiedBuyer && (
                  <span className="inline-block mt-2 text-[10px] font-semibold uppercase tracking-wide text-[#059669]">
                    Verified Buyer
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
