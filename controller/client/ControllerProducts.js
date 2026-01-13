const { object, string, number, date, InferType } = require("yup");
// lưu ý yub là 1 th dùng để validate lại dữ liệu
const brypt = require("bcrypt");
const product = require("./../../models/products");
const user = require("./../../models/users");
var jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const generater = require("./../../helper/generater");
const forgot = require("./../../models/forgots");
const sendMailHepler = require("./../../helper/sendEmail");
const monan = require("./../../models/monan");
const phanloai = require("./../../models/phanloais");
module.exports.getProducts = async (req, res) => {
  const find = {
    deleted: false,
    status: "active",
  };
  // Nếu có keyword, tìm theo title dạng regex
  if (req.query.keyword && req.query.keyword.trim() !== "") {
    const keyword = req.query.keyword.trim();
    const regexp = new RegExp(keyword, "i"); // "i" => không phân biệt hoa thường
    find.title = regexp;
  }

  const response = {};
  console.log("User nếu có là:", res.locals.user);

  try {
    const products = await product.find(find);
    console.log("Sản phẩm là:", products);

    if (!products || products.length === 0) {
      response.status = 404;
      response.message = "Not Found";
    } else {
      response.status = 200;
      response.message = "Success";
      response.data = products;
    }
  } catch (e) {
    console.log("Lỗi khi tìm sản phẩm:", e);
    response.status = 500;
    response.message = "Server Error";
  }

  return res.status(response.status).json(response);
};
// chi tiết sản phẩm
module.exports.getDetail = async (req, res) => {
  const response = {};
  try {
    const slug = req.params.slug;
    console.log("param là : ", slug);
    const products = await product.findOne({
      slug: slug,
      deleted: false,
      status: "active",
    });
    console.log("Products trong detail là : ", products);
    if (!products) {
      throw new Error("sản phẩm không tồn tại ");
    }
    Object.assign(response, {
      status: 200,
      message: "Success",
      data: products,
    });
  } catch (e) {
    Object.assign(response, {
      status: 404,
      message: "Not Found",
    });
  }
  return res.status(response.status).json(response);
};
module.exports.login = async (req, res) => {
  console.log("req body là : ", req.body);
  const { email, password } = req.body;

  const response = {};

  if (!email || !password) {
    Object.assign(response, {
      status: 404,
      message: "Not Found",
    });
  } else {
    try {
      const users = await user.findOne({
        email: email,
        status: "active",
      });
      console.log("user  email là : ", users);
      const result = bcrypt.compareSync(password, users.password);
      console.log("result là : ", result);
      if (!result) {
        Object.assign(response, {
          state: 404,
          message: "Not Found",
        });
      } else {
        const accesstoken = jwt.sign(
          //  lưu  userId và role_id
          { userId: users.id, roleId: users.role_id },
          process.env.JWT_SECRET,
          {
            expiresIn: process.env.JWT_EXPRIRE,
          }
        );
        // tạo luôn refresh lưu vào database : dùng để cấp lại access mới
        const refresh_token = jwt.sign(
          { random: new Date().getTime + Math.random() },
          process.env.JWT_SECRET,
          {
            expiresIn: process.env.JWT_REFRESH_JWT_EXPRIRE,
          }
        );
        // lưu refersh vào database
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
    } catch (e) {
      console.log("lỗi trong chương trình trên là : ", e);
      Object.assign(response, {
        state: 400,
        message: "Bad request",
      });
    }
  }
  res.status(response.state).json({ response });
};
module.exports.register = async (req, res) => {
  // đăng ký
  console.log("body trong đăng ký là : ", req.body);
  let usersschma = object({
    fullname: string().required("Phải nhập họ tên "),
    email: string().email("bắt buộc phải nhập đúng định dạng email"),
    password: string().required("bắt buộc phải nhập mật khẩu "),
  });
  const response = {};
  try {
    // đây chính là validate lại dữ liệu
    const body = await usersschma.validate(req.body, { abortEarly: false });
    //  abortEarly: false : sẽ kiểm tra hết tất cả các lỗi  còn nếu true thì rrquired sai ở đâu thì dừng lại ở đó
    // xử lý dữ liệu
    const height = Number(req.body.height);
    const weight = Number(req.body.weight);
    const bmi = weight / (height * height);
    const phanloais = await phanloai.find();
    console.log(phanloais);
    for (const item of phanloais) {
      console.log(item.bmi_min);
      console.log(item.bmi_max);
      console.log(bmi);
      if (bmi >= item.bmi_min && bmi < item.bmi_max) {
        req.body.phanloai_id = item.id;
        break;
      }
    }
    const bmis = [];
    for (const item of phanloais) {
      bmis.push(item.bmi_min);
    }
    // console.log(bmis.sort());
    // console.log(bmis[0]);
    // console.log(bmis[bmis.length - 1]);
    // console.log("req.body.phanloai_id là : ", req.body.phanloai_id);
    // console.log(bmi);
    // console.log(typeof bmi);
    const activity = Number(req.body.activity);
    var TDEE;
    if (req.body.gender == "male") {
      TDEE = activity * (weight * 15.4 - 27 * height + 717);
    } else {
      TDEE = activity * (weight * 8.7 - 25 * height + 865);
    }
    if (bmi < bmis[1]) {
      req.body.TDEE = TDEE + 500;
    } else if (bmi >= bmis[bmis.length - 1]) {
      req.body.TDEE = TDEE - 500;
    }
    if (!req.body.avatar) {
      req.body.avatar =
        "https://res.cloudinary.com/dmdogr8na/image/upload/v1746949468/hnrnjeaoymnbudrzs7v9.jpg";
    }
    req.body.password = brypt.hashSync(req.body.password, 10);
    // 10 là hash : được gọi là số lần băm
    const users = new user(req.body);
    await users.save();
    Object.assign(response, {
      state: 200,
      message: "success",
      data: users,
    });
  } catch (e) {
    const error = Object.fromEntries(
      e.inner.map((item) => [item.path, item.message])
      // item.path : là email , item.message: là required: email cần phải nhâp
    );
    Object.assign(response, {
      state: 400,
      message: "Bad request",
      error,
    });
  }
  res.status(response.state).json(response);
  // res.status(200).json({ message: "thành công" });
};
module.exports.forgot = async (req, res) => {
  //
  const { email } = req.body; // phá vỡ cấu trúc
  console.log("email trong body là : ", email);
  const response = {};
  // validate lại dữ liệu
  let usersschma = object({
    email: string()
      .required("Bắt buộc phải nhập email")
      .email("bắt buộc phải nhập đúng định dạng email"),
  });
  try {
    const body = await usersschma.validate(req.body, { abortEarly: false });
    const users = await user.findOne({
      email: email,
      status: "active",
      deleted: false,
    });
    console.log("user trong forgot là : ", users);
    if (!users) {
      throw new Error("user not exsit ");
    }
    const forgotSchema = {
      email: email,
      otp: generater.generateRandomString(8),
      expireAt: Date.now(),
    };
    const forgots = new forgot(forgotSchema);
    await forgots.save();
    const subject = "Mã OTP để xác nhận để lấy lại mật khẩu";
    const htmlcontent = `Mã otp xác minh để lấy lại mật khẩu là :${forgotSchema.otp} , lưu ý thời hạn trong vòng 3 phút`;
    sendMailHepler.sendmail(email, subject, htmlcontent);
    Object.assign(response, {
      state: 200,
      message: "success",
    });
  } catch (e) {
    let error = {};
    if (e.name === "ValidationError" && Array.isArray(e.inner)) {
      error = Object.fromEntries(
        e.inner.map((item) => [item.path, item.message])
      );
    } else {
      error = { general: e.message };
    }
    Object.assign(response, {
      state: 404,
      message: "Bad request",
      error,
    });
  }
  return res.status(response.state).json(response);
};
// module.exports.resertpassword = async (req, res) => {
//   const { otp, email } = req.body;
//   // console.log("otp email là : ", req.body);
//   const response = {};
//   try {
//     const forgots = await forgot.findOne({ email: email, otp: otp });
//     if (!forgots) {
//       throw new Error("email not exsit");
//     }
//     // const users = await user.findOne({ email: email });
//     await user.updateOne({ email: email }, { resertpassword: true }); // update để có thể đổi mật khẩu
//     console.log("user trong ");
//     Object.assign(response, {
//       state: 200,
//       message: "success",
//     });
//   } catch (e) {
//     Object.assign(response, {
//       state: 400,
//       message: "Bad request",
//     });
//   }
//   return res.status(response.state).json(response);
// };
module.exports.enterresertpassword = async (req, res) => {
  var { email, password } = req.body;
  console.log("email trong chương trình là : ", req.body);
  password = bcrypt.hashSync(password, 10);
  const response = {};
  try {
    console.log("chạy vào try");
    const users1 = await user.findOne({ email: email });
    console.log("dữ liệu thử là ", users1);
    const users = await user.findOne({ email: email, resertpassword: true });
    console.log("user trong chương trình trên là : ", users);
    if (!users) {
      Object.assign(response, {
        state: 404,
        message: "not found",
      });
      return res.status(response.state).json(response);
    }
    await users.updateOne({ password: password, resertpassword: false });
    Object.assign(response, {
      state: 200,
      message: "success",
    });
  } catch (e) {
    console.log("chạy vào catch");
    Object.assign(response, {
      state: 400,
      message: "Bad request",
    });
  }
  return res.status(response.state).json(response);
};
module.exports.getChuyengia = async (req, res) => {
  const response = {};

  try {
    const chuyengia = await user.find({
      role_id: "68204b309bd5898e0b648bd6",
      deleted: false,
      status: "active",
    });
    if (!chuyengia) {
      throw new Error("Chuyên gia không tồn tại");
    }
    Object.assign(response, {
      status: 200,
      message: "Success",
      data: chuyengia,
    });
  } catch (e) {
    Object.assign(response, {
      status: 404,
      message: "Not Found",
    });
  }
  return res.status(response.status).json(response);
};
module.exports.getMonAn = async (req, res) => {
  const response = {};
  try {
    const slug = req.params.slug;
    var products;
    if (slug == "breakfast") {
      products = await monan
        .find({
          buoi: "683323f460615f08cbed8624",
          levels: "",
          deleted: false,
          status: "active",
        })
        .limit(2);
    }
    if (slug == "lunch") {
      products = await monan
        .find({
          buoi: "6833240a60615f08cbed8625",
          levels: "",
          deleted: false,
          status: "active",
        })
        .limit(2);
    }
    if (slug == "dinner") {
      products = await monan
        .find({
          buoi: "6833241660615f08cbed8626",
          levels: "",
          deleted: false,
          status: "active",
        })
        .limit(2);
    }
    if (!products) {
      return res.status(404).json({ message: "Not Found" });
    }
    Object.assign(response, {
      status: 200,
      message: "success",
      data: products,
    });
  } catch (e) {
    Object.assign(response, {
      status: 500,
      message: "Serrver error",
    });
  }
  return res.status(response.status).json(response);
};
module.exports.getotp = async (req, res) => {
  console.log("req.body là:", req.body);
  const response = {};
  const forgots = await forgot.findOne({ email: req.body.email });
  if (forgots) {
    if (req.body.otp != forgots.otp) {
      console.log("không ok");
      Object.assign(response, {
        status: 500,
        message: "Serrver error",
      });
    } else {
      console.log("quá  ok");
      await user.updateOne({ email: req.body.email }, { resertpassword: true }); // update để có thể đổi mật khẩu
      // if (!users) {
      //   throw new Error("users not exsit");
      // }
      // await users.updateOne({ password: password, resertpassword: false });
      Object.assign(response, {
        status: 200,
        message: "success",
      });
    }
  } else {
    console.log("server bị lỗi");
    Object.assign(response, {
      status: 500,
      message: "Serrver error",
    });
  }
  return res.status(response.status).json(response);
};
module.exports.forgot = async (req, res) => {
  //
  const { email } = req.body; // phá vỡ cấu trúc
  console.log("email trong body là : ", email);
  const response = {};
  // validate lại dữ liệu
  let usersschma = object({
    email: string()
      .required("Bắt buộc phải nhập email")
      .email("bắt buộc phải nhập đúng định dạng email"),
  });
  try {
    const body = await usersschma.validate(req.body, { abortEarly: false });
    const users = await user.findOne({
      email: email,
      status: "active",
      deleted: false,
    });
    console.log("user trong forgot là : ", users);
    if (!users) {
      throw new Error("user not exsit ");
    }
    const forgotSchema = {
      email: email,
      otp: generater.generateRandomString(8),
      expireAt: Date.now(),
    };
    const forgots = new forgot(forgotSchema);
    await forgots.save();
    const subject = "Mã OTP để xác nhận để lấy lại mật khẩu";
    const htmlcontent = `Mã otp xác minh để lấy lại mật khẩu là :${forgotSchema.otp} , lưu ý thời hạn trong vòng 3 phút`;
    sendMailHepler.sendmail(email, subject, htmlcontent);
    Object.assign(response, {
      state: 200,
      message: "success",
    });
  } catch (e) {
    let error = {};
    if (e.name === "ValidationError" && Array.isArray(e.inner)) {
      error = Object.fromEntries(
        e.inner.map((item) => [item.path, item.message])
      );
    } else {
      error = { general: e.message };
    }
    Object.assign(response, {
      state: 404,
      message: "Bad request",
      error,
    });
  }
  return res.status(response.state).json(response);
};
