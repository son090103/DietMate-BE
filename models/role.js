const { default: mongoose } = require("mongoose");
const moongoose = require("mongoose");

const rolesSchema = new moongoose.Schema(
  {
    title: String,
    description: String,
    permissions: [
      {
        userId: {
          type: String, // chỉ lưu id người dùng dưới dạng string
          required: true,
        },
        actions: {
          type: [String], // mảng quyền, ví dụ: ["create", "update", "delete"]
          default: [],
        },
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
const role = mongoose.model("roles", rolesSchema);
module.exports = role;
