const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const requireAuth = require("../middleware/authMiddleware");

const router = express.Router();

function generateToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "30d" });
}

// POST /api/auth/signup
router.post("/signup", async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        error: "ValidationError",
        message: "username, email, and password are all required.",
      });
    }
    if (password.length < 6) {
      return res.status(400).json({
        error: "ValidationError",
        message: "Password must be at least 6 characters.",
      });
    }

    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) {
      return res.status(409).json({
        error: "AlreadyExists",
        message: "An account with that username or email already exists.",
      });
    }

    // Never store the real password — only a one-way hash of it.
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, email, passwordHash });

    const token = generateToken(user._id);
    res.status(201).json({
      token,
      user: {
        id: user._id,
        username: user.username,
        reviewerTier: user.reviewerTier,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        error: "ValidationError",
        message: "email and password are required.",
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      // Deliberately vague — don't reveal whether the email exists at all.
      return res.status(401).json({
        error: "InvalidCredentials",
        message: "Incorrect email or password.",
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({
        error: "InvalidCredentials",
        message: "Incorrect email or password.",
      });
    }

    const token = generateToken(user._id);
    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        reviewerTier: user.reviewerTier,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me — the signed-in user's full profile.
// login/signup only return {id, username, reviewerTier} to keep the auth
// response small; this route is for pages (like Account) that need the
// rest: email, review counts, when they joined.
router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select("-passwordHash");
    if (!user) {
      return res
        .status(404)
        .json({ error: "NotFound", message: "User not found." });
    }

    res.json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        reviewerTier: user.reviewerTier,
        totalReviews: user.totalReviews,
        totalHelpfulUpvotes: user.totalHelpfulUpvotes,
        memberSince: user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
