import React from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Camera, Receipt, CheckCircle2 } from "lucide-react";

const FONT_IMPORT = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500;600&display=swap');
  .font-display { font-family: 'Space Grotesk', sans-serif; }
  .font-body { font-family: 'Inter', sans-serif; }
`;

function VerifiedSeal({ size = 26 }) {
  return (
    <span
      className="inline-flex items-center justify-center shrink-0"
      style={{ transform: "rotate(-8deg)" }}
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

export default function HowVerificationWorksPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] font-body text-[#0F172A]">
      <style>{FONT_IMPORT}</style>

      <header className="border-b border-[#E2E8F0] bg-white/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center">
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

      <main className="max-w-2xl mx-auto px-6 py-16">
        <div className="flex items-center gap-3 mb-2">
          <VerifiedSeal />
          <h1 className="font-display font-bold text-3xl">
            How verification works
          </h1>
        </div>
        <p className="text-[#64748B] mt-3 leading-relaxed">
          The green "Verified Buyer" badge means Verafide checked,
          automatically, that a reviewer actually seems to have bought the
          product — not just that they typed a review.
        </p>

        <div className="mt-10 space-y-6">
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-lg bg-[#EEF2FF] flex items-center justify-center shrink-0">
              <Camera size={18} className="text-[#4F46E5]" />
            </div>
            <div>
              <h2 className="font-display font-semibold text-base">
                1. A real photo of the product
              </h2>
              <p className="text-sm text-[#64748B] mt-1 leading-relaxed">
                At least one product photo has to be attached to the review.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-lg bg-[#EEF2FF] flex items-center justify-center shrink-0">
              <Receipt size={18} className="text-[#4F46E5]" />
            </div>
            <div>
              <h2 className="font-display font-semibold text-base">
                2. A receipt that scans as real
              </h2>
              <p className="text-sm text-[#64748B] mt-1 leading-relaxed">
                A photo of the purchase receipt is scanned automatically (this
                takes a couple of seconds — it's genuinely reading the image,
                not just checking a file was attached). To pass, it needs to
                contain at least two of these four signals: a price amount, a
                "total"-style word, purchase-related language (tax, invoice,
                register, etc.), and a date.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-lg bg-[#EEF2FF] flex items-center justify-center shrink-0">
              <CheckCircle2 size={18} className="text-[#4F46E5]" />
            </div>
            <div>
              <h2 className="font-display font-semibold text-base">
                3. Both checks pass
              </h2>
              <p className="text-sm text-[#64748B] mt-1 leading-relaxed">
                Only when both the photo and the receipt scan succeed does a
                review earn the badge. It's decided automatically by Verafide's
                systems — reviewers can't set it themselves.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 bg-white border border-[#E2E8F0] rounded-xl p-5">
          <h2 className="font-display font-semibold text-sm mb-2">
            The honest limits of this
          </h2>
          <p className="text-sm text-[#64748B] leading-relaxed">
            This check is a free, automated first pass — not a guarantee. It can
            occasionally reject a real receipt that's blurry or oddly lit, and a
            determined person could try to fake it. Treat the badge as a
            meaningful signal that most casual fake reviews won't have, not as
            absolute proof.
          </p>
        </div>
      </main>
    </div>
  );
}
