const { default: mongoose } = require("mongoose");
const moongoose = require("mongoose");
const slug = require("mongoose-slug-updater");
mongoose.plugin(slug);
const monanSchema = new mongoose.Schema({
  title: String,
  thumbnail: String,
  anhxemtruoc: String,
  description: String,
  thanhphan: String,
  nguyenlieu: String,
  step: [
    {
      step: String,
      image: String,
    },
  ],
  calo: Number,
  position: Number,
  status: String,
  phanloai_id: String,
  deleted: {
    type: Boolean,
    default: false,
  },
  buoi: String,
  levels: String, // dùng để phân loại sản phẩm
});
const Product = mongoose.model("monans", monanSchema);
module.exports = Product;
