const jwt = require("jsonwebtoken");
const User = require("../../models/users");
const blacklist = require("./../../models/blacklist");
const auth = async (req, res, next) => {
  console.log("đang vào middleware của admin");
  const token = req.header("Authorization")?.replace("Bearer ", "");
  if (!token)
    return res.status(401).json({ message: "No token, authorization denied" });
  try {
    const existblacklist = await blacklist.findOne({ token: token });
    if (existblacklist) {
      throw new Error("Token in BlackList");
    }
    console.log("đang chạy vào test useradmin");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("decode là: ", decoded.roleId);
    if (decoded.roleId != "68204b309bd5898e0b648bd6") {
      return res
        .status(401)
        .json({ message: " authorization denied , no Chuyengia" });
    }
    res.locals.user = await User.findOne({ _id: decoded.userId }).select(
      "-password"
    );
    if (!res.locals.user)
      return res.status(401).json({ message: "User not found" });
    res.locals.token = token;
    next();
  } catch (err) {
    console.log("lỗi trong chương trình admin là : ", err);
    res.status(401).json({ message: "Token is not valid" });
  }
};

module.exports = auth;
