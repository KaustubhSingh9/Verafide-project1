require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");
const productRoutes = require("./routes/product.routes");
const reviewRoutes = require("./routes/review.routes");
const authRoutes = require("./routes/auth.routes");
const errorHandler = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Serves saved review photos so their URLs actually load in the browser.
// Deliberately only "photos", never "receipts" — those stay private,
// used only by the verification engine.
app.use(
  "/uploads/photos",
  express.static(path.join(__dirname, "uploads", "photos")),
);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/reviews", reviewRoutes);

// Must be registered LAST, after all routes.
app.use(errorHandler);

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Verafide API running on port ${PORT}`));
});
