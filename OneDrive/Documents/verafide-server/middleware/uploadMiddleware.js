const multer = require("multer");
const fs = require("fs");
const path = require("path");

// Files are now saved for real, to two separate folders:
//   uploads/photos    — served publicly, so review photos actually load
//   uploads/receipts  — NEVER served publicly (see Review.js: receiptUrl
//                        is only ever fed to the verification engine)
const photosDir = path.join(__dirname, "..", "uploads", "photos");
const receiptsDir = path.join(__dirname, "..", "uploads", "receipts");
fs.mkdirSync(photosDir, { recursive: true });
fs.mkdirSync(receiptsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, file.fieldname === "receipt" ? receiptsDir : photosDir);
  },
  filename: (req, file, cb) => {
    // Unique name so two people uploading "photo.jpg" at the same
    // moment never overwrite each other.
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB per file — real phone photos can be large
});

// Matches the frontend's ReviewForm: multiple files under "photos",
// one file under "receipt".
const reviewUploads = upload.fields([
  { name: "photos", maxCount: 6 },
  { name: "receipt", maxCount: 1 },
]);

module.exports = { reviewUploads };
