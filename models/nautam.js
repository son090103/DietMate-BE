const mongoose = require("mongoose");
const nautamSchema = new mongoose.Schema({
  user_id: String,
  monan_id: Array,
  status: String,
  phanloai_id: String,
  deleted: {
    type: Boolean,
    default: false,
  },
  expireAt: {
    type: Date,
    expires: 60, // có nghĩa là 180 giây : 3 phút thời gian tồn tại của bảng
  },
});
const Nautam = mongoose.model("nautams", nautamSchema);
module.exports = Nautam;
