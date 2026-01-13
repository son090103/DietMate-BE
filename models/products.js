const { default: mongoose } = require("mongoose");
const moongoose = require("mongoose");
const slug = require("mongoose-slug-updater");
mongoose.plugin(slug);
const productsSchema = new moongoose.Schema(
  {
    title: String,
    description: String,
    thanhphan: String,
    price: Number,
    thumbnails: Array,
    quantity: Number,
    deleted: {
      type: Boolean,
      default: false,
    },
    deleteAt: Date,
    status: String,
    discountPer: Number,
    slug: { type: String, slug: "title", unique: true },
  },
  {
    timestamps: true,
  }
);
const product = mongoose.model("products", productsSchema);
module.exports = product;
