const mongoose = require("mongoose");
const roomchatSchema = new mongoose.Schema(
  {
    title: String,
    avatar: String,
    typeroom: String,
    status: String,
    users: [
      {
        user_id: String,
        role: String,
      },
    ],
    deleted: {
      type: Boolean,
      default: false,
    },
    deleteAt: Date,
  },
  {
    timestamps: true,
  }
);
const roomchat = mongoose.model("roomchats", roomchatSchema);
module.exports = roomchat;
