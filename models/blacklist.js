// model này là lưu những token bị hết hạn và để không login được vào nữa vì token không thể xóa được
const mongoose = require("mongoose");
const findOrCreate = require("mongoose-findorcreate");
const { date } = require("yup");
const blacklistShema = new mongoose.Schema(
  {
    token: String,
    exp: Date,
  },
  {
    timestamps: true,
  }
);
blacklistShema.plugin(findOrCreate);
const blacklist = mongoose.model("blacklists", blacklistShema);
module.exports = blacklist;
