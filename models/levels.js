const { default: mongoose } = require("mongoose");
const moongoose = require("mongoose");

const levelshema = new moongoose.Schema(
  {
    title: String,
    description: String,
    price: Number,
    permisstion: {
      type: Array,
      default: [], // nhóm quyền sẽ gồm nhiều quyền
    },
    deleted: {
      type: Boolean,
      default: false,
    },
    deleteAt: Date,
    status: String,
  },

  {
    timestamps: true,
  }
);
const role = mongoose.model("levels", levelshema);
module.exports = role;
