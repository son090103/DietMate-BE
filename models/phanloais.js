const mongoose = require("mongoose");
const phanloaishema = new mongoose.Schema(
  {
    loai: String,
    deleted: {
      type: Boolean,
      default: false,
    },
    bmi_min: Number,
    bmi_max: Number,
  },
  {
    timestamps: true,
  }
);
const phanloai = mongoose.model("phanloais", phanloaishema);
module.exports = phanloai;
