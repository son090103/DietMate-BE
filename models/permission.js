const mongoose = require("mongoose");

const permissionSchema = new mongoose.Schema({
  name: { type: String, required: true }, // Tên quyền (vd: "create_user")
  module: { type: String, required: true }, // Thuộc module nào (vd: "User")
  action: { type: String, required: true }, // Hành động (vd: "create", "read", "update", "delete")
  description: String,
});

const Permission = mongoose.model("permissions", permissionSchema);
module.exports = Permission;
