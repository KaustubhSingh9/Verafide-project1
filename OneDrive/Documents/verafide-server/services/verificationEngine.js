/**
 * Verification Engine
 * -------------------
 * Decides whether a review earns "Verified Buyer" status:
 *   1. At least one product photo must be attached.
 *   2. The receipt image must, when OCR'd, contain enough signals that
 *      commonly appear on real purchase receipts (a price, a "total"-style
 *      keyword, transaction language, and/or a date).
 *
 * Honest limitation: this is free, local, keyword-based heuristic checking,
 * not a trained receipt classifier. It can be fooled by a cleverly faked
 * image, and it can reject a real but blurry/low-quality receipt photo.
 * It's a real improvement over "did they attach any file at all," not a
 * guarantee.
 */

const Tesseract = require("tesseract.js");

const VALID_RECEIPT_TYPES = ["image/jpeg", "image/png", "image/webp"];

function hasCurrencyAmount(text) {
  // Matches "$12.99", "12.99", "USD 12.99", etc. — the X.XX price pattern
  // is common on receipts and uncommon in random photos' OCR noise.
  return /[$€£₹]\s?\d{1,6}(\.\d{2})?|\b\d{1,6}\.\d{2}\b/.test(text);
}
function hasTotalKeyword(text) {
  return /\b(total|subtotal|amount due|balance due|grand total)\b/i.test(text);
}
function hasTransactionKeyword(text) {
  return /\b(tax|receipt|invoice|order|qty|item|cash|change|visa|mastercard|debit|credit|thank you|store|register|transaction)\b/i.test(
    text,
  );
}
function hasDatePattern(text) {
  return /\b\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}\b/.test(text);
}

async function runReceiptOcr(receiptFile) {
  if (!receiptFile) return { matched: false, reason: "no_receipt_uploaded" };

  if (
    receiptFile.mimetype &&
    !VALID_RECEIPT_TYPES.includes(receiptFile.mimetype)
  ) {
    // PDFs aren't OCR'd yet — that needs a PDF-to-image conversion step
    // first. Treated as "couldn't verify," not an outright rejection.
    return { matched: false, reason: "pdf_not_yet_supported_for_ocr" };
  }

  if (receiptFile.size && receiptFile.size < 5 * 1024) {
    return { matched: false, reason: "file_too_small_to_scan" };
  }

  let text = "";
  try {
    const result = await Tesseract.recognize(receiptFile.path, "eng");
    text = result.data.text || "";
  } catch (err) {
    return { matched: false, reason: "ocr_failed" };
  }

  const signalCount = [
    hasCurrencyAmount(text),
    hasTotalKeyword(text),
    hasTransactionKeyword(text),
    hasDatePattern(text),
  ].filter(Boolean).length;

  // Require at least 2 of 4 signals — balances catching real receipts
  // against random unrelated photos triggering a false positive.
  const matched = signalCount >= 2;
  return {
    matched,
    reason: matched ? "ocr_signals_matched" : "ocr_insufficient_signals",
  };
}

/**
 * @param {{ photoFiles: Array, receiptFile: object|null }} submission
 *   receiptFile is expected to be a multer disk-storage file object (has
 *   .path, .mimetype, .size) — not a stripped-down metadata object.
 */
async function verifyReview({ photoFiles, receiptFile }) {
  const hasPhoto = Array.isArray(photoFiles) && photoFiles.length > 0;
  const ocrResult = await runReceiptOcr(receiptFile);
  const isVerifiedBuyer = hasPhoto && ocrResult.matched;

  return {
    isVerifiedBuyer,
    failureReason: isVerifiedBuyer
      ? null
      : !hasPhoto
        ? "missing_product_photo"
        : ocrResult.reason,
  };
}

module.exports = { verifyReview };
