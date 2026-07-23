const express = require("express");
const Product = require("../models/Product");

const router = express.Router();

// GET /api/products — returns all products
router.get("/", async (req, res) => {
  try {
    const products = await Product.find();
    res.json({ products });
  } catch (err) {
    res.status(500).json({ error: "ServerError", message: err.message });
  }
});

// GET /api/products/:slug — returns one product by its slug
router.get("/:slug", async (req, res) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug });
    if (!product) {
      return res.status(404).json({ error: "NotFound", message: "Product not found." });
    }
    res.json({ product });
  } catch (err) {
    res.status(500).json({ error: "ServerError", message: err.message });
  }
});

module.exports = router;
