const mongoose = require("mongoose");

// Exists purely to enforce "one helpful vote per user per review" and to
// let a user un-vote.
const upvoteSchema = new mongoose.Schema(
  {
    review: { type: mongoose.Schema.Types.ObjectId, ref: "Review", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

upvoteSchema.index({ review: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("Upvote", upvoteSchema);
