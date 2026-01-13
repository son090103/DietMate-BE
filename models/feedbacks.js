const mongoose = require("mongoose");
const feedbackSchema = new mongoose.Schema(
  {
    user_id: String,
    content: String,
    description: String,
    images: Array,
    deleted: {
      type: Boolean,
      default: false,
    },
    replies: [
      {
        user_id: String,
        content: String,
      },
    ],
    deleteAt: Date,
  },
  {
    timestamps: true,
  }
);
const feedback = mongoose.model("feedbacks", feedbackSchema);
module.exports = feedback;
