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

const TIER_COLORS = {
  Newcomer: "#64748B",
  Bronze: "#B45309",
  Silver: "#64748B",
  Gold: "#CA8A04",
  Platinum: "#4F46E5",
};

export default function AccountPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const token = localStorage.getItem("verafide_token");

    fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.message || "Couldn't load your account.");
        }
        setProfile(data.user);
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

      <main className="max-w-lg mx-auto px-6 py-14">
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
          <p className="text-sm text-[#64748B]">Loading your account…</p>
        )}

        {user && error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        {user && profile && (
          <>
            <div className="flex items-center gap-4 mb-8">
              <div className="w-14 h-14 rounded-full bg-[#4F46E5] text-white font-display font-bold text-xl flex items-center justify-center">
                {profile.username.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="font-display font-bold text-2xl">
                  {profile.username}
                </h1>
                <span
                  className="font-data text-[11px] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wide"
                  style={{
                    color: TIER_COLORS[profile.reviewerTier] || "#64748B",
                    background: "#F1F5F9",
                  }}
                >
                  {profile.reviewerTier} Reviewer
                </span>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#E2E8F0] divide-y divide-[#E2E8F0]">
              <Field label="Email" value={profile.email} />
              <Field label="Reviews written" value={profile.totalReviews} />
              <Field
                label="Helpful votes received"
                value={profile.totalHelpfulUpvotes}
              />
              <Field
                label="Member since"
                value={new Date(profile.memberSince).toLocaleDateString(
                  undefined,
                  {
                    year: "numeric",
                    month: "long",
                  },
                )}
              />
            </div>

            <Link
              to="/my-reviews"
              className="inline-block mt-6 text-sm font-medium text-[#4F46E5] hover:underline"
            >
              View my reviews →
            </Link>
          </>
        )}
      </main>
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div className="flex items-center justify-between px-5 py-4">
      <span className="text-sm text-[#64748B]">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}
