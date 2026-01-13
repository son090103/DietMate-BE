const product = require("./../../models/products");
const user = require("./../../models/users");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const monan = require("./../../models/monan");
const uploadToCloud = require("../../helper/uploadtocloud");
const donhang = require("./../../models/donhangs");
const feebback = require("./../../models/feedbacks");
const feedback = require("./../../models/feedbacks");
module.exports.login = async (req, res) => {
  console.log("đang vào login của admin");
  console.log("req body là : ", req.body);
  const { email, password } = req.body;

  const response = {};
  if (!email || !password) {
    Object.assign(response, {
      state: 404,
      message: "Email hoặc mật khẩu không được bỏ trống",
    });
  } else {
    try {
      const users = await user.findOne({ email });

      // Không tìm thấy user
      if (!users) {
        Object.assign(response, {
          state: 404,
          message: "Email không tồn tại",
        });
      }
      // Check role_id nếu đây là login admin
      else if (users.role_id !== "admin") {
        Object.assign(response, {
          state: 403,
          message: "Bạn không có quyền truy cập trang Admin",
        });
      }
      // Check mật khẩu
      else {
        const result = bcrypt.compareSync(password, users.password);
        if (!result) {
          Object.assign(response, {
            state: 400,
            message: "Sai mật khẩu",
          });
        } else {
          const accesstoken = jwt.sign(
            { userId: users.id, roleId: users.role_id },
            process.env.JWT_SECRET,
            {
              expiresIn: process.env.JWT_EXPRIRE,
            }
          );
          const refresh_token = jwt.sign(
            { random: new Date().getTime + Math.random() },
            process.env.JWT_SECRET,
            {
              expiresIn: process.env.JWT_REFRESH_JWT_EXPRIRE,
            }
          );
          await user.updateOne(
            { _id: users },
            {
              refresh_token: refresh_token,
            }
          );
          Object.assign(response, {
            state: 200,
            message: "Success",
            access_Token: accesstoken,
            refresh_token: refresh_token,
          });
        }
      }
    } catch (e) {
      console.log("Lỗi server:", e.message);
      Object.assign(response, {
        state: 500,
        message: "Lỗi server",
      });
    }
  }
  res.status(response.state).json({ response });
};
module.exports.createproduct = async (req, res) => {
  const files = req.files || [];
  const uploadedImages = {};

  for (const file of files) {
    const url = await uploadToCloud(file.buffer);

    // Nếu chưa có mảng thì khởi tạo
    if (!uploadedImages[file.fieldname]) {
      uploadedImages[file.fieldname] = [];
    }

    uploadedImages[file.fieldname].push(url);
  }

  if (uploadedImages["thumbnails"]) {
    req.body.thumbnails = uploadedImages["thumbnails"]; // Lưu mảng ảnh
  }

  console.log("body là:", req.body);

  const response = {};
  try {
    if (Object.keys(req.body).length === 0) {
      throw new Error("Không có dữ liệu được gửi lên");
    }
    req.body.price = Number(req.body.price);
    req.body.quantity = Number(req.body.quantity);
    req.body.discountPer = Number(req.body.discountPer);
    const products = new product(req.body);
    await products.save();
    Object.assign(response, {
      status: 200,
      message: "Success",
    });
  } catch (e) {
    console.log("lỗi chương trình là : ", e.message);
    Object.assign(response, {
      status: 500,
      message: "Server Error",
    });
  }

  res.status(response.status).json(response);
  // res.status(200).json({ message: "success" });
};
module.exports.getAlluser = async (req, res) => {
  const response = {};
  try {
    const users = await user.find({}).select("-password");
    Object.assign(response, {
      status: 200,
      message: "Success",
      data: users,
    });
  } catch (e) {
    console.log("lỗi chương trình là : ", e.message);
    Object.assign(response, {
      status: 500,
      message: "Server Error",
    });
  }

  res.status(response.status).json(response);
};
module.exports.getProfile = async (req, res) => {
  console.log("đang vào profile admin");
  const response = {
    status: 200,
    message: "Success",
    data: res.locals.user, //new UserTranform(res.locals.user), : nếu bạn muốn thiết lập thuộc tính bên front
  };
  res.status(response.status).json(response);
};
module.exports.getMonAn = async (req, res) => {
  const response = {};
  try {
    const find = {};
    const ObjectProducts = {
      currentPagination: 1,
      limitPagination: 5, // 1 trang 5 sản phẩm
    };
    const page = req.query.page;
    if (page) {
      ObjectProducts.currentPagination = page;
      console.log("curentPage là : ", ObjectProducts.currentPagination);
      const skip =
        (ObjectProducts.currentPagination - 1) * ObjectProducts.limitPagination;
      console.log("số trang bỏ qua là: ", skip);
      ObjectProducts.skip = skip; // thực hiện thêm 1 thuộc tính trong ObjectProducts
    }
    const countPagination = await monan.countDocuments(find); // tính count
    console.log("tổng số sản phẩm là : ", countPagination);
    const countPhanTrang = Math.ceil(
      countPagination / ObjectProducts.limitPagination
    );
    console.log("tổng số trang là: ", countPhanTrang);
    const monans = await monan
      .find(find)
      .limit(ObjectProducts.limitPagination)
      .skip(ObjectProducts.skip);
    Object.assign(response, {
      status: 200,
      message: "Success",
      data: { monans, countPhanTrang },
    });
  } catch (e) {
    console.log("lỗi chương trình là : ", e.message);
    Object.assign(response, {
      status: 500,
      message: "Server Error",
    });
  }
  res.status(response.status).json(response);
};
module.exports.getSanpham = async (req, res) => {
  const response = {};
  try {
    const find = {};

    // Lấy giá trị sort từ query string
    const sortOrder = req.query.sort; // 'asc' hoặc 'desc'
    const action = req.query.action;
    const keyword = req.query.keyword;

    let sortOption = {};

    if (sortOrder === "asc") {
      sortOption.price = 1; // tăng dần
    } else if (sortOrder === "desc") {
      sortOption.price = -1; // giảm dần
    }

    if (action) {
      find.status = action;
    }

    // Nếu có keyword, tìm theo title (không phân biệt hoa thường)
    if (keyword && keyword.trim() !== "") {
      find.title = new RegExp(keyword.trim(), "i");
    }

    console.log("Điều kiện tìm kiếm:", find);

    // Tìm và sắp xếp sản phẩm
    const products = await product.find(find).sort(sortOption);

    Object.assign(response, {
      status: 200,
      message: "Success",
      data: products,
    });
  } catch (e) {
    console.log("Lỗi trong chương trình trên là:", e);
    Object.assign(response, {
      status: 500,
      message: "Server Error",
    });
  }

  res.status(response.status).json(response);
};
module.exports.changestatus = async (req, res) => {
  try {
    const { id } = req.params;
    const products = await product.findById(id);

    if (!products) {
      return res.status(404).json({ message: "Not Found" });
    }

    const newStatus = products.status === "active" ? "inactive" : "active";

    await product.updateOne({ _id: id }, { status: newStatus });

    return res.status(200).json({
      message: "success",
      status: newStatus,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: "Server Error" });
  }
};
module.exports.changeStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const users = await user.findById(id);

    if (!users) {
      return res.status(404).json({ message: "Not Found" });
    }

    const newStatus = users.status === "active" ? "inactive" : "active";

    await user.updateOne({ _id: id }, { status: newStatus });

    return res.status(200).json({
      message: "success",
      status: newStatus,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: "Server Error" });
  }
};
module.exports.getDoanhSo = async (req, res) => {
  const donhangs = await donhang.find({});
  const yearlyTotals = {}; // { 2024: {1: total,...}, 2025: {...} }

  for (const item of donhangs) {
    const date = new Date(item.createdAt);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;

    if (!yearlyTotals[year]) yearlyTotals[year] = {};
    if (!yearlyTotals[year][month]) yearlyTotals[year][month] = 0;

    yearlyTotals[year][month] += item.totalsprice || 0;
  }

  // Chuyển sang mảng [{ year, month, total }]
  const result = [];
  for (const [year, months] of Object.entries(yearlyTotals)) {
    for (const [month, total] of Object.entries(months)) {
      result.push({ year: Number(year), month: Number(month), total });
    }
  }

  console.log("doanh số là : ", result);
  res.status(200).json({
    status: 200,
    message: "Success",
    data: result,
  });
};
module.exports.thembaiviet = async (req, res) => {
  // console.log("Body:", req.body);
  // console.log("Files:", req.files);
  // res.json({ message: "Đã nhận dữ liệu", data: req.body });
  try {
    // console.log("Body:", req.body); // { content: "..." }
    // console.log("Files:", req.files); // []
    let images = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const link = await uploadToCloud(file.buffer);
        images.push(link);
      }
    }
    console.log("ảnh là : ", req.files);
    const feedbacks = new feebback({
      user_id: res.locals.user.id,
      description: req.body.description,
      images,
    });
    await feedbacks.save();
    return res.status(200).json({ message: "success" });
  } catch (err) {
    console.error("AddFeedback error:", err);
    return res.status(500).json({ error: "Server error" });
  }
};
module.exports.getBlock = async (req, res) => {
  const response = {};
  const result = [];
  try {
    const feedbacks = await feedback.find({});

    for (let item of feedbacks) {
      // tìm user theo userId trong feedback
      const userInfo = await user.findOne({ _id: item.user_id });

      // push vào result kèm thông tin user
      result.push({
        ...item.toObject(), // convert feedback document sang plain object
        user: userInfo.fullname, // thêm user info
      });
    }

    Object.assign(response, {
      status: 200,
      message: "Success",
      data: result,
    });
  } catch (error) {
    Object.assign(response, {
      status: 500,
      message: "Server Error",
      error: error.message,
    });
  }

  return res.status(response.status).json(response);
};
module.exports.deleteBlock = async (req, res) => {
  const { id } = req.params;
  const response = {};
  try {
    const result = await feedback.deleteOne({ _id: id });

    if (result.deletedCount === 1) {
      response.success = true;
      response.message = "Feedback deleted successfully";
    } else {
      response.success = false;
      response.message = "Feedback not found or already deleted";
    }

    res.status(200).json(response);
  } catch (e) {
    console.error("Error deleting feedback:", e);
    response.success = false;
    response.message = "Server error while deleting feedback";
    res.status(500).json(response);
  }
};
module.exports.getDetailSanpham = async (req, res) => {
  const { id } = req.params;
  const response = {};
  try {
    const products = await product.findOne({ _id: id });
    Object.assign(response, {
      status: 200,
      message: "Success",
      data: products,
    });
  } catch (e) {
    console.log("Lỗi trong chương trình trên là:", e);
    Object.assign(response, {
      status: 500,
      message: "Server Error",
    });
  }

  res.status(response.status).json(response);
};

module.exports.putDetailSanpham = async (req, res) => {
  const { id } = req.params;
  const response = {};
  try {
    const files = req.files || [];
    const uploadedImages = {};

    // Upload tất cả file trước
    for (const file of files) {
      const url = await uploadToCloud(file.buffer);
      if (!uploadedImages[file.fieldname]) {
        uploadedImages[file.fieldname] = [];
      }
      uploadedImages[file.fieldname].push(url);
    }

    // Gán thumbnails nếu có
    if (uploadedImages["thumbnails"]) {
      req.body.thumbnails = uploadedImages["thumbnails"];
    }

    // Kiểm tra dữ liệu gửi lên
    if (Object.keys(req.body).length === 0) {
      return res
        .status(400)
        .json({ status: 400, message: "Không có dữ liệu được gửi lên" });
    }

    // Convert sang số (nếu có)
    if (req.body.price) req.body.price = Number(req.body.price);
    if (req.body.quantity) req.body.quantity = Number(req.body.quantity);
    if (req.body.discountPer)
      req.body.discountPer = Number(req.body.discountPer);

    // Update
    const productDoc = await product.findById(id);
    if (!productDoc) {
      return res
        .status(404)
        .json({ status: 404, message: "Không tìm thấy sản phẩm" });
    }

    await productDoc.updateOne(req.body);

    Object.assign(response, {
      status: 200,
      message: "Success",
      data: { ...req.body },
    });
  } catch (e) {
    console.error(e);
    Object.assign(response, {
      status: 500,
      message: "Server Error",
    });
  }
  return res.status(response.status).json(response);
};
module.exports.deleteSanpham = async (req, res) => {
  const { id } = req.params;

  try {
    const products = await product.findById(id);

    if (!products) {
      return res.status(404).json({ message: "Product not found" });
    }

    await products.deleteOne();

    return res.status(200).json({ message: "Product deleted successfully" });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: "Server error", error: e.message });
  }
};
