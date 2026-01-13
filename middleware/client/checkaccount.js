const user = require("./../../models/users");
const jwt = require("jsonwebtoken");
const blacklist = require("./../../models/blacklist");
const phanloaibuoi = require("./../../models/phanloaibuois");
module.exports.checkaccount = async (req, res, next) => {
  console.log("đang vào middle của client");
  const response = {};
  const authorizationHeader = req.get("Authorization");

  const token = authorizationHeader && authorizationHeader?.split(" ")[1]; // bỏ đi Bearer, lấy từ khoảng trắng đầu tiên
  if (!token) {
    console.log("token không tồn tại");
    Object.assign(response, {
      state: 401,
      message: "Unthorization",
    });
  } else {
    try {
      const existblacklist = await blacklist.findOne({ token: token });
      if (existblacklist) {
        throw new Error("Token in BlackList");
      }
      const decode = jwt.verify(token, process.env.JWT_SECRET); // bỏi vì mình mã hóa có 2 giá trị
      console.log("decode: ", decode);
      const users = await user
        .findOne({ _id: decode.userId })
        .select("-password -refresh_token");
      if (!users) {
        throw new Error("User not exist "); // throw thì lập tức chạy xuống catch
      }
      var phanloaibuois;
      if (users.phanloai_id == "6829e9ae6e68c88a04b2794c") {
        console.log("trường hợp nhiều buổi");
        phanloaibuois = await phanloaibuoi.find({});
        res.locals.phanloaibuois = phanloaibuois;
      } else {
        console.log("trường hợp ít buổi");
        phanloaibuois = await phanloaibuoi.find({ status: "1" });
        res.locals.phanloaibuois = phanloaibuois;
      }
      console.log("roken tồn tại");
      res.locals.user = users;
      res.locals.exp = decode.exp;
      res.locals.token = token;
      return next();
    } catch (e) {
      console.log("chương trình đang bị lỗi ");
      Object.assign(response, {
        state: 401,
        message: "Unthorization",
      });
      return res.status(response.state).json(response);
    }
  }
};

module.exports.middle = async (req, res, next) => {
  const response = {};
  const authorizationHeader = req.get("Authorization");
  const token = authorizationHeader && authorizationHeader?.split(" ")[1]; // bỏ đi Bearer, lấy từ khoảng trắng đầu tiên
  if (!token) {
    Object.assign(response, {
      state: 401,
      message: "Unthorization",
    });
  } else {
    try {
      const existblacklist = await blacklist.findOne({ token: token });
      if (existblacklist) {
        throw new Error("Token in BlackList");
      }
      const decode = jwt.verify(token, process.env.JWT_SECRET);
      console.log("decode: ", decode);
      const users = await user
        .findOne({ _id: decode.userId })
        .select("-password -refresh_token");
      if (!users) {
        throw new Error("User not exist "); // throw thì lập tức chạy xuống catch
      }
      res.locals.user = users;
      res.locals.exp = decode.exp;
      res.locals.token = token;
    } catch (e) {
      Object.assign(response, {
        state: 401,
        message: "Unthorization",
      });
    }
  }
  next();
};
