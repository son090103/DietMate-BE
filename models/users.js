const mongoose = require("mongoose");
const userSchema = new mongoose.Schema(
  {
    fullname: String,
    email: String,
    password: String,
    levels: String, // quyết định gói của người dùng
    phone: String,
    avatar: String,
    role_id: String, // vai trò của người dùng
    statusOnline: String,
    friends: [
      {
        user_id: String,
        roomchat_id: String,
      },
    ],
    acceptFriends: Array,
    requestFrineds: Array,
    status: {
      type: String,
      default: "active",
    },
    levels: String,
    deleted: {
      type: Boolean,
      default: false,
    },
    ketnoi: {
      type: String,
      default: "no",
    },
    phanloai_id: String,
    deleteAt: Date,
    gender: String,
    diachi: String,
    resertpassword: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);
const user = mongoose.model("users", userSchema);
module.exports = user;
