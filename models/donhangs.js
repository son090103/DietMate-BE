const generater = require("./../helper/generater");
const mongoose = require("mongoose");
const donhangSchema = new mongoose.Schema(
  {
    user_id: String,
    products: [
      {
        product_id: String,
        title: String,
        thumbnail: String,
        quantity: Number,
        total: Number,
      },
    ], // đầy là danh sách những người bạn để kết bạn
    status: {
      type: String,
      default: "pending",
    },
    deleted: {
      type: Boolean,
      default: false,
    },
    totalsprice: Number,
  },
  {
    timestamps: true,
  }
);
const donhang = mongoose.model("donhangs", donhangSchema);
module.exports = donhang;
