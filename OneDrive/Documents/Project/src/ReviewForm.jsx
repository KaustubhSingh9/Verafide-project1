import React, { useState } from "react";
import { X, Star, Camera, Receipt, Loader2 } from "lucide-react";

/**
 * Verafide — Review Submission Modal
 * Posts to POST /api/reviews (multipart/form-data) via the api service.
 * Uses the same design tokens as Homepage.jsx / ProductPage.jsx.
 *
 * Usage:
 *   <ReviewForm productSlug={product.slug} productName={product.name}
 *     onClose={() => setOpen(false)} onSubmitted={(review) => ...} />
 */

const FONT_IMPORT = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@600;700&family=Inter:wght@400;500;600&display=swap');
  .font-display { font-family: 'Space Grotesk', sans-serif; }
`;

export default function ReviewForm({
  productSlug,
  productName,
  onClose,
  onSubmitted,
  mode = "demo",
}) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [body, setBody] = useState("");
  // Each entry is { file, url } — url is a local object URL created at
  // selection time so we don't recreate it on every render.
  const [photos, setPhotos] = useState([]);
  const [receipt, setReceipt] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const canSubmit = rating > 0 && body.trim().length >= 10 && !submitting;

  function addPhotos(fileList) {
    const newPhotos = Array.from(fileList).map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));
    setPhotos((prev) => [...prev, ...newPhotos]);
  }

  function removePhoto(index) {
    setPhotos((prev) => {
      const next = [...prev];
      URL.revokeObjectURL(next[index].url);
      next.splice(index, 1);
      return next;
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit) return;

    setSubmitting(true);
    setError(null);

    // DEMO MODE: no backend is connected yet, so we build the review object
    // right here in the browser instead of calling an API that doesn't
    // exist. This mirrors the real verification rule (at least one photo +
    // a receipt both required) so the UI behaves the same way it will once
    // the real /api/reviews endpoint is wired in — see verificationEngine.js.
    if (mode === "demo") {
      setTimeout(() => {
        const isVerifiedBuyer = photos.length > 0 && Boolean(receipt);

        onSubmitted?.({
          id: Date.now(),
          user: "you",
          tier: "Newcomer",
          rating,
          date: "Just now",
          body: body.trim(),
          upvotes: 0,
          verified: isVerifiedBuyer,
          hasPhoto: photos.length > 0,
          // Local-only previews: these URLs only work in this browser tab
          // and disappear on refresh — real persistence needs the
          // backend's file storage, not this.
          photoPreviewUrls: photos.map((p) => p.url),
        });
        setSubmitting(false);
        onClose?.();
      }, 500);
      return;
    }

    // LIVE MODE: talks to the real Express backend (verafide-server,
    // running on port 5000). Sends every photo under "photos" — see
    // middleware/uploadMiddleware.js which accepts multiple.
    try {
      const formData = new FormData();
      formData.append("productSlug", productSlug);
      formData.append("rating", rating);
      formData.append("body", body.trim());
      photos.forEach((p) => formData.append("photos", p.file));
      if (receipt) formData.append("receipt", receipt);

      const token = localStorage.getItem("verafide_token");
      const res = await fetch("http://localhost:5000/api/reviews", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(
          data.message || "Couldn't submit your review. Please try again.",
        );
      }

      const data = await res.json();
      const r = data.review;

      // The backend doesn't serve real image files yet (photoUrls are
      // just placeholder paths), so we keep using the same local blob
      // previews the demo mode uses — the review itself is genuinely
      // saved in MongoDB now, only the *displayed* photo is still local.
      onSubmitted?.({
        id: r._id,
        user: r.user?.username || "you",
        tier: r.user?.reviewerTier || "Newcomer",
        rating: r.rating,
        date: "Just now",
        body: r.body,
        upvotes: r.helpfulUpvotes || 0,
        verified: r.isVerifiedBuyer,
        hasPhoto: photos.length > 0,
        photoPreviewUrls: photos.map((p) => p.url),
      });
      onClose?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const displayRating = hoverRating || rating;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 p-4"
      onClick={onClose}
    >
      <style>{FONT_IMPORT}</style>
      <div
        className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0]">
          <div>
            <h2 className="font-display font-bold text-lg text-[#0F172A]">
              Write a review
            </h2>
            {productName && (
              <p className="text-sm text-[#64748B] mt-0.5">{productName}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-[#64748B] hover:text-[#0F172A] transition-colors"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
          {/* Rating picker */}
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-2">
              Your rating
            </label>
            <div
              className="flex items-center gap-1"
              onMouseLeave={() => setHoverRating(0)}
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onMouseEnter={() => setHoverRating(n)}
                  onClick={() => setRating(n)}
                  className="p-0.5"
                  aria-label={`Rate ${n} star${n > 1 ? "s" : ""}`}
                >
                  <Star
                    size={28}
                    fill={n <= displayRating ? "#F59E0B" : "none"}
                    stroke={n <= displayRating ? "#F59E0B" : "#E2E8F0"}
                    strokeWidth={1.5}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Review text */}
          <div>
            <label
              htmlFor="review-body"
              className="block text-sm font-medium text-[#0F172A] mb-2"
            >
              Your review
            </label>
            <textarea
              id="review-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={5}
              placeholder="What worked, what didn't, and would you buy it again?"
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent resize-none"
            />
            <p className="text-xs text-[#94A3B8] mt-1">
              {body.trim().length}/10 characters minimum
            </p>
          </div>

          {/* Photos — multiple allowed */}
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-2">
              Add photos
            </label>
            <div className="flex flex-wrap gap-2">
              {photos.map((p, i) => (
                <div
                  key={p.url}
                  className="relative w-16 h-16 rounded-lg overflow-hidden border border-[#E2E8F0] group"
                >
                  <img
                    src={p.url}
                    alt={`Attached photo ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removePhoto(i)}
                    aria-label={`Remove photo ${i + 1}`}
                    className="absolute top-0.5 right-0.5 bg-black/60 rounded-full p-0.5 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={11} />
                  </button>
                </div>
              ))}
              <label
                htmlFor="upload-photos"
                className="w-16 h-16 flex flex-col items-center justify-center gap-0.5 border border-dashed border-[#E2E8F0] rounded-lg cursor-pointer hover:border-[#4F46E5] hover:bg-[#F8FAFC] transition-colors"
              >
                <input
                  id="upload-photos"
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.length) addPhotos(e.target.files);
                    e.target.value = ""; // allows re-selecting the same file again later
                  }}
                />
                <Camera size={16} className="text-[#4F46E5]" />
                <span className="text-[9px] text-[#94A3B8]">Add</span>
              </label>
            </div>
            <p className="text-[10px] text-[#94A3B8] mt-1.5">
              Of the product itself — attach as many as you like
            </p>
          </div>

          {/* Receipt — single file, used only for verification */}
          <UploadTile
            icon={<Receipt size={18} />}
            label="Add receipt"
            helpText="Unlocks Verified Buyer"
            file={receipt}
            onChange={setReceipt}
            accept="image/*,.pdf"
          />

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="text-sm font-medium text-[#64748B] hover:text-[#0F172A] px-4 py-2 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="flex items-center gap-2 text-sm font-medium bg-[#4F46E5] text-white px-4 py-2.5 rounded-lg hover:bg-[#3730A3] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {submitting && <Loader2 size={14} className="animate-spin" />}
              {submitting ? "Submitting…" : "Post review"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function UploadTile({ icon, label, helpText, file, onChange, accept }) {
  const inputId = `upload-${label.replace(/\s+/g, "-").toLowerCase()}`;
  return (
    <div className="flex items-center gap-3 border border-dashed border-[#E2E8F0] rounded-lg px-3.5 py-3 hover:border-[#4F46E5] hover:bg-[#F8FAFC] transition-colors">
      <label
        htmlFor={inputId}
        className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer"
      >
        <input
          id={inputId}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => onChange(e.target.files?.[0] || null)}
        />
        <span className="text-[#4F46E5]">{icon}</span>
        <div className="min-w-0">
          <span className="block text-xs font-medium text-[#0F172A] truncate">
            {file ? file.name : label}
          </span>
          {!file && (
            <span className="block text-[10px] text-[#94A3B8]">{helpText}</span>
          )}
        </div>
      </label>
      {file && (
        <button
          type="button"
          onClick={() => onChange(null)}
          aria-label={`Remove ${label.toLowerCase()}`}
          className="text-[#94A3B8] hover:text-[#0F172A] transition-colors shrink-0"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
