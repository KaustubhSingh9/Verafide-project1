const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    rating: { type: Number, required: true, min: 1, max: 5 },
    body: { type: String, required: true, minlength: 10, maxlength: 3000 },

    // Supports multiple photos, matching the frontend's multi-photo upload.
    photoUrls: { type: [String], default: [] },
    receiptUrl: { type: String, default: null }, // never shown publicly — only fed to the verification engine

    // Written ONLY by the verification service (services/verificationEngine.js).
    // Never trust a client-supplied value for this field.
    isVerifiedBuyer: { type: Boolean, default: false },

    helpfulUpvotes: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// One review per user per product.
reviewSchema.index({ product: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("Review", reviewSchema);
