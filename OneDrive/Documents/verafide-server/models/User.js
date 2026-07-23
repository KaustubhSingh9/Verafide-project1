const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, minlength: 3 },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true },

    totalHelpfulUpvotes: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
    reviewerTier: {
      type: String,
      enum: ["Newcomer", "Bronze", "Silver", "Gold", "Platinum"],
      default: "Newcomer",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
