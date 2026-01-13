const mongoose = require("mongoose");
const cardsSchema = new mongoose.Schema(
  {
    user_id: String,
    products: [
      {
        product_id: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);
const card = mongoose.model("cards", cardsSchema);
module.exports = card;
