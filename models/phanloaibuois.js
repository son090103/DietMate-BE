const mongoose = require("mongoose");
const slug = require("mongoose-slug-updater");
const phanloaibuoishema = new mongoose.Schema(
  {
    user_id: String, // dùng để check xem của người gầy người ôms hay người béo
    buoi: String,
    status: String,
    slug: { type: String, slug: "buoi", unique: true },
  },
  {
    timestamps: true,
  }
);
const phanloai = mongoose.model("phanloaibuois", phanloaibuoishema);
module.exports = phanloai;
