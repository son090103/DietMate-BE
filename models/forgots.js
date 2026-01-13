const mongoose = require("mongoose");
const forgotSchema = new mongoose.Schema(
  {
    email: String,
    otp: String,
    // lưu thời gian hết hạn
    expireAt: {
      type: Date,
      expires: 180, // có nghĩa là 180 giây : 3 phút
    },
  },
  {
    timestamps: true,
  }
);
const forgot = mongoose.model("forgots", forgotSchema);
module.exports = forgot;
