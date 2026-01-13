const user = require("./../../models/users");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

module.exports.getLoginChuyengia = async (req, res) => {
  console.log("Đang vào login của chuyên gia");
  console.log("req body là:", req.body);

  const { email, password } = req.body;
  const response = {};

  if (!email || !password) {
    return res.json({
      state: 404,
      message: "Email hoặc mật khẩu không được bỏ trống",
    });
  }

  try {
    const users = await user.findOne({ email });

    // Không tìm thấy user
    if (!users) {
      return res.json({
        state: 404,
        message: "Email không tồn tại",
      });
    }

    // Check role_id nếu đây là login chuyên gia (admin ID chỉ là ví dụ)
    if (users.role_id !== "68204b309bd5898e0b648bd6") {
      return res.json({
        state: 403,
        message: "Bạn không có quyền truy cập trang chuyên gia",
      });
    }

    // Check mật khẩu
    const result = await bcrypt.compare(password, users.password);
    if (!result) {
      return res.json({
        state: 400,
        message: "Sai mật khẩu",
      });
    }

    // Tạo token
    const accessToken = jwt.sign(
      { userId: users.id, roleId: users.role_id },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPRIRE,
      }
    );

    const refreshToken = jwt.sign(
      { random: new Date().getTime() + Math.random() },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_REFRESH_JWT_EXPRIRE,
      }
    );

    // Lưu refresh token vào DB
    await user.updateOne({ _id: users._id }, { refresh_token: refreshToken });

    return res.json({
      state: 200,
      message: "Success",
      access_Token: accessToken,
      refresh_token: refreshToken,
    });
  } catch (e) {
    console.error("Lỗi server:", e.message);
    return res.json({
      state: 500,
      message: "Lỗi server",
    });
  }
};
module.exports.getChaxbox = async (req, res) => {
  res.send("ok");
};
module.exports.getProfile = async (req, res) => {
  console.log("đang vào profile admin");
  const response = {
    status: 200,
    message: "Success",
    data: res.locals.user,
  };
  res.status(response.status).json(response);
};

module.exports.getFriend = async (req, res) => {
  const user_chuyengia = res.locals.user;
  const friend = user_chuyengia.friends;
  const result = [];
  for (const item of friend) {
    const users = await user.findOne({ _id: item.user_id });
    result.push(users);
  }
  const response = {
    status: 200,
    message: "Success",
    data: result,
  };
  res.status(response.status).json(response);
};
