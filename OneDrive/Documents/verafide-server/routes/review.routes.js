const express = require("express");
const Product = require("../models/Product");
const Review = require("../models/Review");
const { reviewUploads } = require("../middleware/uploadMiddleware");
const { verifyReview } = require("../services/verificationEngine");
const requireAuth = require("../middleware/authMiddleware");

const router = express.Router();

async function recalculateProductRating(productId) {
  const reviews = await Review.find({ product: productId }, "rating");
  const totalReviews = reviews.length;
  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sum = 0;

  for (const r of reviews) {
    distribution[r.rating] += 1;
    sum += r.rating;
  }

  await Product.findByIdAndUpdate(productId, {
    totalReviews,
    averageRating: totalReviews ? Number((sum / totalReviews).toFixed(1)) : 0,
    ratingDistribution: distribution,
  });
}

// GET /api/reviews/recent — most recent reviews across all products, for
// the homepage feed. Public — no login needed to browse it.
router.get("/recent", async (req, res, next) => {
  try {
    const reviews = await Review.find({})
      .select("-receiptUrl")
      .sort({ createdAt: -1 })
      .limit(10)
      .populate("product", "name slug")
      .populate("user", "username reviewerTier");

    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

// GET /api/reviews/mine — reviews written by the signed-in user, most
// recent first, with basic product info attached so the page can link
// back to what each review was about.
router.get("/mine", requireAuth, async (req, res, next) => {
  try {
    const reviews = await Review.find({ user: req.userId })
      .select("-receiptUrl")
      .sort({ createdAt: -1 })
      .populate("product", "name slug imageUrl");

    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

// GET /api/reviews?product=<slug> — list reviews for one product
router.get("/", async (req, res, next) => {
  try {
    const { product: slug } = req.query;
    if (!slug) {
      return res.status(400).json({
        error: "ValidationError",
        message: "?product=<slug> is required.",
      });
    }

    const product = await Product.findOne({ slug });
    if (!product) {
      return res
        .status(404)
        .json({ error: "NotFound", message: "Product not found." });
    }

    const reviews = await Review.find({ product: product._id })
      .select("-receiptUrl")
      .sort({ helpfulUpvotes: -1 })
      .populate("user", "username reviewerTier");

    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

// POST /api/reviews — create a review (multipart/form-data)
router.post("/", requireAuth, reviewUploads, async (req, res, next) => {
  try {
    const { productSlug, rating, body } = req.body;

    if (!productSlug || !rating || !body) {
      return res.status(400).json({
        error: "ValidationError",
        message: "productSlug, rating, and body are required.",
      });
    }

    const product = await Product.findOne({ slug: productSlug });
    if (!product) {
      return res
        .status(404)
        .json({ error: "NotFound", message: "Product not found." });
    }

    const photoFiles = req.files?.photos || [];
    const receiptFile = req.files?.receipt?.[0] || null;

    // The Verification Engine — not the client — decides isVerifiedBuyer.
    // OCR takes a couple of seconds — this is genuinely doing image
    // recognition now, not an instant check.
    const { isVerifiedBuyer, failureReason } = await verifyReview({
      photoFiles,
      receiptFile,
    });

    // Only block when a receipt WAS uploaded and specifically failed the
    // content check — never block just because no receipt was attached at
    // all (that's a valid, intentionally-unverified review) or because the
    // product photo was missing (a separate concern from the receipt).
    const receiptContentFailures = [
      "ocr_insufficient_signals",
      "ocr_failed",
      "pdf_not_yet_supported_for_ocr",
      "file_too_small_to_scan",
    ];
    if (receiptFile && receiptContentFailures.includes(failureReason)) {
      return res.status(422).json({
        error: "ReceiptNotRecognized",
        message:
          "We couldn't recognize that as a receipt. Try a clearer photo showing the total and date, or remove it to post without verification.",
      });
    }

    // Real URLs now — built from the files multer actually saved to disk.
    // req.protocol + req.get("host") means this works whether you're on
    // localhost or a real deployed domain, without hardcoding either.
    const origin = `${req.protocol}://${req.get("host")}`;
    const photoUrls = photoFiles.map(
      (f) => `${origin}/uploads/photos/${f.filename}`,
    );

    const review = await Review.create({
      product: product._id,
      user: req.userId,
      rating: Number(rating),
      body,
      photoUrls,
      // Not a public URL on purpose — receipts are never served (see
      // Review.js). This is just enough of a reference to find the file
      // on disk again later if ever needed.
      receiptUrl: receiptFile ? receiptFile.path : null,
      isVerifiedBuyer,
    });

    await recalculateProductRating(product._id);

    const populated = await review.populate("user", "username reviewerTier");
    const { receiptUrl, ...safeReview } = populated.toObject();
    res.status(201).json({ review: safeReview });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
