const blacklist = require("./../../models/blacklist");
const chat = require("./../../models/chats");
const roomchat = require("./../../models/room-chat");
const cart = require("./../../models/cards");
const product = require("./../../models/products");
const monan = require("./../../models/monan");
const nautam = require("./../../models/nautam");
const phanloaibuoi = require("./../../models/phanloaibuois");
const feebback = require("./../../models/feedbacks");
const user = require("./../../models/users");
const { v4: uuidv4 } = require("uuid");
let crypto = require("crypto");
const moment = require("moment");
const os = require("os");
// const pendingpayment = require("./../models/pendingpayments");
const level = require("./../../models/levels");
const donhang = require("./../../models/donhangs");
const feedback = require("./../../models/feedbacks");
const uploadToCloud = require("../../helper/uploadtocloud");

module.exports.getUser = (req, res) => {
  console.log("đang vào profile");
  const response = {
    status: 200,
    message: "Success",
    data: res.locals.user, //new UserTranform(res.locals.user), : nếu bạn muốn thiết lập thuộc tính bên front
  };
  res.status(response.status).json(response);
};
module.exports.logout = async (req, res) => {
  try {
    await blacklist.findOrCreate(
      { token: res.locals.token },
      {
        token: res.locals.token,
        exp: res.locals.exp, // lưu vào thời gian hết hạn
      }
    );

    const response = {
      status: 200,
      message: "Success",
    };
    res.status(response.status).json(response);
  } catch (error) {
    console.error("Lỗi thêm vào blacklist:", error);
    res.status(500).json({
      status: 500,
      message: "Server error",
    });
  }
};
module.exports.getRoomchat = async (req, res) => {
  // _io.once("connection", (socket) => {
  //   console.log("vẫn chạy vào socket");
  //   console.log("Client connected:", socket.id);
  //   socket.on("send_message", (data) => {
  //     console.log("send_message:", data);
  // thêm tin nhắn vào
  // const roomchats = await roomchat.findOne({
  //   deleted: false,
  //   users: {
  //     $all: [
  //       { $elemMatch: { user_id: data.chuyengia_id } },
  //       { $elemMatch: { user_id: res.locals.user.id } },
  //     ],
  //   },
  // });
  // if (roomchats) {
  //   const chats = new chat({
  //     user_id: res.locals.user.id,
  //     room_chat_id: roomchats.id,
  //     content: data.content,
  //     images: "",
  //   });
  //   await chats.save();
  // }
  // socket.emit("receive_message", {
  //   user_id: res.locals.user.id,
  //   content: data.content,
  // });
  //   });
  // });
  const chuyengia_id = req.params.chuyengia_id;
  const users = await user.findOne({ _id: chuyengia_id });
  console.log("roomchat id là : ", chuyengia_id);
  const response = {};
  try {
    const roomchats = await roomchat.findOne({
      deleted: false,
      users: {
        $all: [
          { $elemMatch: { user_id: chuyengia_id } },
          { $elemMatch: { user_id: res.locals.user.id } },
        ],
      },
    });
    const chats = await chat.find({
      room_chat_id: roomchats.id,
      deleted: false,
    });

    if (!roomchats) {
      throw new Error("Phòng chat không tồn tại");
    }
    Object.assign(response, {
      status: 200,
      message: "Success",
      data: { chats, users },
    });
  } catch (e) {
    Object.assign(response, {
      status: 404,
      message: "not Found",
    });
  }
  res.status(response.status).json(response);
};
module.exports.postRoomchat = async (req, res) => {
  console.log("req body là : ", req.body);
  console.log("đang vào thêm chat");
  const chuyengia_id = req.params.chuyengia_id;

  console.log("chuyên gia  id là : ", chuyengia_id);
  const response = {};
  try {
    console.log("sắp thành công");
    const roomchats = await roomchat.findOne({
      deleted: false,
      users: {
        $all: [
          { $elemMatch: { user_id: chuyengia_id } },
          { $elemMatch: { user_id: res.locals.user.id } },
        ],
      },
    });
    console.log("roomchat là : ", roomchats.id);
    if (!roomchats) {
      Object.assign(response, {
        status: 404,
        message: "not Found",
      });
      return res.status(404).json({ status: 404, message: "Not Found" });
    }
    console.log("giai đoạn 1");
    const chats = new chat({
      user_id: res.locals.user.id,
      room_chat_id: roomchats.id,
      content: req.body.content.content,
      images: "",
    });
    console.log("giai đoạn 2");
    await chats.save();
    console.log("giai đoạn 3");
    Object.assign(response, {
      status: 200,
      message: "Success",
    });
    console.log("thành công");
  } catch (e) {
    console.log("thất bại");
    Object.assign(response, {
      status: 404,
      message: "not Found",
    });
  }
  res.status(response.status).json(response);
};
module.exports.addtocart = async (req, res) => {
  const response = {};
  try {
    let userCart = await cart.findOne({ user_id: res.locals.user.id });
    if (!userCart) {
      userCart = new cart({
        user_id: res.locals.user.id,
      });
      await userCart.save();
    }
    const productid = req.body.id_product;

    const iid = userCart.products;
    console.log("iid: ", iid);
    for (const item of iid) {
      console.log("item._id là :", item.id);
      if (item.product_id == productid) {
        Object.assign(response, {
          status: 400,
          message: "Sản phẩm đã có trong giỏ hàng.",
        });
        return res.status(response.status).json(response);
      }
    }
    console.log("products id là : ", productid);

    await cart.updateOne(
      {
        user_id: res.locals.user.id,
      },
      { $push: { products: { product_id: productid } } }
    );

    Object.assign(response, {
      status: 200,
      success: "Success",
    });
  } catch (e) {
    console.log("lỗi trong chương trình là : ", e);
    Object.assign(response, {
      status: 500,
      success: "Server error",
    });
  }
  return res.status(response.status).json(response);
};
module.exports.getCart = async (req, res) => {
  const response = {};
  try {
    let userCart = await cart.findOne({ user_id: res.locals.user.id });
    if (!userCart) {
      Object.assign(response, {
        status: 404,
        success: "Not Found",
      });
    }
    const result = [];
    for (let item of userCart.products) {
      const products = await product.findOne({ _id: item.product_id });
      console.log("sản phẩm là : ", products);
      result.push(products);
    }
    Object.assign(response, {
      status: 200,
      success: "Success",
      data: result,
    });
  } catch (e) {
    console.log("lỗi trong chương trình là : ", e);
    Object.assign(response, {
      status: 500,
      success: "Server error",
    });
  }
  return res.status(response.status).json(response);
};
module.exports.getAllMenu = async (req, res) => {
  const response = {};
  try {
    const slug = req.params.slug;
    const phanloaibuois = await phanloaibuoi.findOne({
      slug: slug,
    });
    console.log("phân loại buổi trong chương trình trên là : ", phanloaibuois);
    var loc;
    if (req.query) {
      loc = req.query.ankieng;
      console.log("lọc là: ", loc);
    }
    const regexp = new RegExp(loc, "i");
    var find;
    const nautams = await nautam.findOne({ user_id: res.locals.user.id });
    var products;
    if (nautams) {
      if (req.query.ankieng) {
        const product_id = nautams.monan_id;
        products = await monan.find({
          buoi: phanloaibuois.id,
          deleted: false,
          status: "active",
          phanloai_id: res.locals.user.phanloai_id,
          _id: { $ne: product_id },
          title: { $not: regexp },
        });
      } else {
        const product_id = nautams.monan_id;
        products = await monan.find({
          buoi: phanloaibuois.id,
          deleted: false,
          status: "active",
          phanloai_id: res.locals.user.phanloai_id,
          _id: { $ne: product_id },
        });
      }
    } else {
      if (req.query.ankieng) {
        products = await monan.find({
          buoi: phanloaibuois.id,
          deleted: false,
          status: "active",
          phanloai_id: res.locals.user.phanloai_id,
          title: { $not: regexp },
        });
      } else {
        console.log("chạy vào trang cuối");
        products = await monan.find({
          buoi: phanloaibuois.id,
          deleted: false,
          status: "active",
          phanloai_id: res.locals.user.phanloai_id,
        });
      }
    }
    if (!products) {
      return res.status(404).json({ message: "Not Found" });
    }
    console.log("products là : ", products);
    Object.assign(response, {
      status: 200,
      success: "Success",
      data: products,
    });
  } catch (e) {
    console.log("lỗi trong chương trình là : ", e);
    Object.assign(response, {
      status: 500,
      success: "Server error",
    });
  }
  return res.status(response.status).json(response);
};
module.exports.phanloaibuois = async (req, res) => {
  const response = {};
  try {
    const phanloaibuois = res.locals.phanloaibuois;
    console.log("use là : ", res.locals.user);
    console.log("phân loại buồi là : ", res.locals.phanloaibuois);
    if (!phanloaibuois) {
      Object.assign(response, {
        status: 404,
        success: "Not Found",
      });
    }
    Object.assign(response, {
      status: 200,
      success: "Success",
      data: phanloaibuois,
    });
  } catch (e) {
    console.log("lỗi trong chương trình là : ", e);
    Object.assign(response, {
      status: 500,
      success: "Server error",
    });
  }
  return res.status(response.status).json(response);
};
module.exports.getMonan = async (req, res) => {
  const response = {};
  try {
    const slug = req.params.slug;
    const monans = await monan.findOne({ status: "active", slug: slug });
    if (!monans) {
      Object.assign(response, {
        status: 404,
        success: "Not Found",
      });
    }
    Object.assign(response, {
      status: 200,
      success: "Success",
      data: monans,
    });
  } catch (e) {
    console.log("lỗi trong chương trình là : ", e);
    Object.assign(response, {
      status: 500,
      success: "Server error",
    });
  }
  return res.status(response.status).json(response);
};
module.exports.getCongdong = async (req, res) => {
  const response = {};
  const results = [];
  try {
    const feebbacks = await feebback.find({});
    for (let item of feebbacks) {
      const users = await user.findOne({ _id: item.user_id });
      results.push({ ...item.toObject(), users });
    }
    Object.assign(response, {
      status: 200,
      success: "Success",
      data: results,
    });
  } catch (e) {
    console.log("lỗi trong chương trình là : ", e);
    Object.assign(response, {
      status: 500,
      success: "Server error",
    });
  }
  return res.status(response.status).json(response);
};
module.exports.deleteSanphan = async (req, res) => {
  const response = {};
  try {
    const id = req.params.id;
    console.log(" id của sản phẩm là : ", id);
    await cart.updateOne(
      {
        user_id: res.locals.user.id,
      },
      {
        $pull: { products: { product_id: id } },
      }
    );
    Object.assign(response, {
      status: 200,
      success: "Success",
    });
  } catch (e) {
    console.log("lỗi trong chương trình là: ", e);
    Object.assign(response, {
      status: 500,
      success: "Server error",
    });
  }
  return res.status(response.status).json(response);
};
module.exports.payment = async (req, res) => {
  console.log("body là : ", req.body.newForm);
  let amount = 0;
  amount = req.body.newForm.totalsprice;
  const userId = res.locals.user.id;
  console.log("userid là : ", userId);
  console.log(amount);
  if (!amount || !userId)
    return res.status(400).send("Missing amount or user_id");
  console.log("qua");
  let date = new Date();
  let createDate = moment(date).format("YYYYMMDDHHmmss");
  function getLocalIpAddress() {
    const interfaces = os.networkInterfaces();

    for (const name of Object.keys(interfaces)) {
      for (const iface of interfaces[name]) {
        // Bỏ qua địa chỉ nội bộ (127.0.0.1) và địa chỉ IPv6
        if (iface.family === "IPv4" && !iface.internal) {
          return iface.address;
        }
      }
    }

    return "127.0.0.1"; // fallback nếu không có IP nào phù hợp
  }

  const clientIp = getLocalIpAddress();
  let locale = req.body.language;
  if (locale === null || locale === "") {
    locale = "vn";
  }
  console.log("locale: ", locale);
  console.log("process.env.VNP_HASH_SECRET: ", process.env.VNP_HASH_SECRET);
  const txnRef = uuidv4();
  let returnUrl = encodeURIComponent(process.env.VNP_RETURNURL);
  let currCode = "VND";
  let vnp_Params = {};
  vnp_Params["vnp_Version"] = "2.1.0";
  vnp_Params["vnp_Command"] = "pay";
  vnp_Params["vnp_TmnCode"] = process.env.VNP_TMNCODE;
  vnp_Params["vnp_Locale"] = "vn";
  vnp_Params["vnp_CurrCode"] = currCode;
  vnp_Params["vnp_TxnRef"] = txnRef;
  vnp_Params["vnp_OrderInfo"] = `${userId}`;
  vnp_Params["vnp_OrderType"] = "other";
  vnp_Params["vnp_Amount"] = amount * 100;
  vnp_Params["vnp_ReturnUrl"] = returnUrl;
  vnp_Params["vnp_IpAddr"] = clientIp;
  vnp_Params["vnp_CreateDate"] = createDate;
  // Optional bankCode nếu có
  let bankCode = req.body.bankCode;
  if (bankCode !== null && bankCode !== "") {
    vnp_Params["vnp_BankCode"] = bankCode;
  }
  let querystring = require("qs");
  // let vnpUrl = process.env.VNP_PAYURL;
  const sortedParams = Object.keys(vnp_Params)
    .sort()
    .reduce((obj, key) => {
      obj[key] = vnp_Params[key];
      return obj;
    }, {});

  // Tạo vnp_SecureHash với SHA-256
  const signData = querystring.stringify(sortedParams, { encode: false });
  const hmac = crypto.createHmac("sha512", process.env.VNP_HASH_SECRET);
  const signed = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");
  vnp_Params["vnp_SecureHash"] = signed;

  // Tạo URL thanh toán
  const vnpUrl =
    process.env.VNP_PAYURL +
    "?" +
    querystring.stringify(vnp_Params, { encode: false });
  console.log("signData:", signData);
  console.log("vnp_SecureHash:", vnp_Params["vnp_SecureHash"]);
  console.log("vnp_Params:", vnp_Params);
  console.log("vnpUrl:", vnpUrl);
  // const pendingpayments = new pendingpayment({
  //   vnp_TxnRef: txnRef,
  //   user_id: userId,
  //   products: selectedItems,
  //   totalsprice: amount,
  // });
  // const madonhang = generater.generateRandomString(6);
  // pendingpayments.madonhang = madonhang;
  // await pendingpayments.save();
  for (let item of req.body.newForm.products) {
    const products = await product.findOne({ _id: item.product_id });

    if (!products) {
      throw new Error(`Không tìm thấy sản phẩm với ID: ${item.product_id}`);
    }

    if (item.quantity > products.quantity) {
      throw new Error(`Sản phẩm "${products.title}" không đủ số lượng tồn kho`);
    }

    const qualitys = products.quantity - item.quantity;
    await products.updateOne({ quantity: qualitys });
  }

  console.log("req.body trong chương trình là : ", req.body);
  const donhangs = new donhang(req.body.newForm);
  await donhangs.save();
  res.status(200).json({
    success: true,
    url: vnpUrl,
  });
};
module.exports.getLevles = async (req, res) => {
  const response = {};
  try {
    const levels = await level.find({});
    if (!levels) {
      Object.assign(response, {
        status: 404,
        success: "Not Found",
      });
    }
    Object.assign(response, {
      status: 200,
      success: "Success",
      data: levels,
    });
  } catch (e) {
    console.log("lỗi trong chương trình là : ", e);
    Object.assign(response, {
      status: 500,
      success: "Server error",
    });
  }
  return res.status(response.status).json(response);
};

module.exports.chongoi = async (req, res) => {
  console.log("chạy vào chôngi");
  console.log("chongoi là: ", req.body);
  const userId = res.locals.user.id;
  const amount = Number(req.body.price);
  const level_id = req.body.id;
  console.log(amount);
  console.log("ia là : ", level_id);
  if (!amount || !userId)
    return res.status(400).send("Missing amount or user_id");

  let date = new Date();
  let createDate = moment(date).format("YYYYMMDDHHmmss");
  function getLocalIpAddress() {
    const interfaces = os.networkInterfaces();

    for (const name of Object.keys(interfaces)) {
      for (const iface of interfaces[name]) {
        // Bỏ qua địa chỉ nội bộ (127.0.0.1) và địa chỉ IPv6
        if (iface.family === "IPv4" && !iface.internal) {
          return iface.address;
        }
      }
    }

    return "127.0.0.1"; // fallback nếu không có IP nào phù hợp
  }

  const clientIp = getLocalIpAddress();
  let locale = req.body.language;
  if (locale === null || locale === "") {
    locale = "vn";
  }
  console.log("locale: ", locale);
  console.log("process.env.VNP_HASH_SECRET: ", process.env.VNP_HASH_SECRET);
  const txnRef = uuidv4();
  let returnUrl = encodeURIComponent("http://localhost:5173/levels");
  let currCode = "VND";
  let vnp_Params = {};
  vnp_Params["vnp_Version"] = "2.1.0";
  vnp_Params["vnp_Command"] = "pay";
  vnp_Params["vnp_TmnCode"] = process.env.VNP_TMNCODE;
  vnp_Params["vnp_Locale"] = "vn";
  vnp_Params["vnp_CurrCode"] = currCode;
  vnp_Params["vnp_TxnRef"] = txnRef;
  vnp_Params["vnp_OrderInfo"] = `${userId}`;
  vnp_Params["vnp_OrderType"] = "other";
  vnp_Params["vnp_Amount"] = amount * 100;
  vnp_Params["vnp_ReturnUrl"] = returnUrl;
  vnp_Params["vnp_IpAddr"] = clientIp;
  vnp_Params["vnp_CreateDate"] = createDate;
  // Optional bankCode nếu có
  let bankCode = req.body.bankCode;
  if (bankCode !== null && bankCode !== "") {
    vnp_Params["vnp_BankCode"] = bankCode;
  }
  let querystring = require("qs");
  // let vnpUrl = process.env.VNP_PAYURL;
  const sortedParams = Object.keys(vnp_Params)
    .sort()
    .reduce((obj, key) => {
      obj[key] = vnp_Params[key];
      return obj;
    }, {});

  // Tạo vnp_SecureHash với SHA-256
  const signData = querystring.stringify(sortedParams, { encode: false });
  const hmac = crypto.createHmac("sha512", process.env.VNP_HASH_SECRET);
  const signed = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");
  vnp_Params["vnp_SecureHash"] = signed;

  // Tạo URL thanh toán
  const vnpUrl =
    process.env.VNP_PAYURL +
    "?" +
    querystring.stringify(vnp_Params, { encode: false });
  const id = req.body.id;
  res.cookie("levels_id", id, {
    httpOnly: true, // bảo mật: cookie không truy cập được qua JS
    maxAge: 24 * 60 * 60 * 1000, // 1 ngày
  });
  await user.updateOne({ _id: res.locals.user._id }, { levels: level_id });
  res.status(200).json({
    success: true,
    url: vnpUrl,
  });
  // res.status(200).json({ message: "success" });
};
module.exports.donhang = async (req, res) => {
  const response = {};
  try {
    const donhangs = await donhang.find({ user_id: res.locals.user.id });

    if (!donhangs || donhangs.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy đơn hàng nào cho người dùng này",
        data: [],
      });
    }

    return res.status(200).json({
      success: true,
      message: "Lấy danh sách đơn hàng thành công",
      data: donhangs,
    });
  } catch (error) {
    console.error("Lỗi khi lấy đơn hàng:", error);
    return res.status(500).json({
      success: false,
      message: "Đã xảy ra lỗi máy chủ",
      error: error.message,
    });
  }
};
module.exports.addfeedback = async (req, res) => {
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

    const feedbacks = new feebback({
      user_id: res.locals.user.id,
      content: req.body.content,
      images,
    });

    await feedbacks.save();
    return res.status(200).json({ message: "success" });
  } catch (err) {
    console.error("AddFeedback error:", err);
    return res.status(500).json({ error: "Server error" });
  }
};
module.exports.editProfile = (req, res) => {
  const updatedUser = req.body; // nhận toàn bộ dữ liệu từ frontend
  console.log("Dữ liệu nhận được:", updatedUser);

  // trả về dữ liệu đã nhận để frontend cập nhật
  return res.status(200).json({
    success: true,
    message: "Cập nhật hồ sơ thành công",
    data: updatedUser,
  });
};
// controllers/moderationController.js
const axios = require("axios");

let requestCountMinute = 0;
let tokenCountMinute = 0;
let requestCountDay = 0;

let lastMinuteReset = Date.now();
let lastDayReset = Date.now();

const resetCounters = () => {
  const now = Date.now();

  // Reset mỗi phút
  if (now - lastMinuteReset >= 60 * 1000) {
    requestCountMinute = 0;
    tokenCountMinute = 0;
    lastMinuteReset = now;
  }

  // Reset mỗi ngày
  if (now - lastDayReset >= 24 * 60 * 60 * 1000) {
    requestCountDay = 0;
    lastDayReset = now;
  }
};

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

exports.checkFeeback = async (req, res) => {
  try {
    resetCounters();
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ ok: false, error: "missing_text" });
    }

    // Ước lượng token (1 token ≈ 4 ký tự)
    const inputTokenCount = Math.ceil(text.length / 4);

    console.log(
      `📊 Input token count: ${inputTokenCount}, Token/min: ${tokenCountMinute}, Req/min: ${requestCountMinute}, Req/day: ${requestCountDay}`
    );

    // Giới hạn
    if (tokenCountMinute + inputTokenCount > 5000) {
      return res.status(429).json({
        ok: false,
        error: "token_limit_exceeded",
        message: "Quá nhiều token trong 1 phút.",
      });
    }

    if (requestCountMinute >= 250) {
      return res.status(429).json({
        ok: false,
        error: "request_limit_exceeded",
        message: "Quá nhiều request trong 1 phút.",
      });
    }

    if (requestCountDay >= 10000) {
      return res.status(429).json({
        ok: false,
        error: "daily_limit_exceeded",
        message: "Quá nhiều request trong 1 ngày.",
      });
    }

    console.log(`📩 Moderation input: ${text}`);

    const callModeration = async (input, retries = 5) => {
      for (let i = 0; i < retries; i++) {
        try {
          const response = await axios.post(
            "https://api.openai.com/v1/moderations",
            {
              model: "omni-moderation-latest",
              input,
            },
            {
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
              },
            }
          );

          console.log("📤 Moderation API response:", response.data);

          // Cập nhật counters
          requestCountMinute++;
          requestCountDay++;
          const outputTokenCount = Math.ceil(
            JSON.stringify(response.data).length / 4
          );
          tokenCountMinute += inputTokenCount + outputTokenCount;

          if (response.data?.results?.[0]) {
            return response.data.results[0];
          } else {
            return { flagged: false, categories: {}, category_scores: {} };
          }
        } catch (err) {
          if (err.response?.status === 429 && i < retries - 1) {
            const retryAfter = err.response.headers["retry-after"];
            const wait = retryAfter
              ? parseInt(retryAfter, 10) * 1000
              : 2000 * Math.pow(2, i); // exponential backoff
            console.warn(
              `⚠️ 429 rate limited. Retry ${i + 1}/${retries} in ${
                wait / 1000
              }s`
            );
            await delay(wait);
            continue;
          }
          throw err;
        }
      }
      throw new Error("Không có kết quả moderation sau nhiều lần thử");
    };

    const result = await callModeration(text);

    return res.json({
      ok: true,
      flagged: result.flagged || false,
      categories: result.categories || {},
      category_scores: result.category_scores || {},
    });
  } catch (err) {
    console.error("❌ Moderation error:", err.message);
    return res.status(500).json({
      ok: false,
      error: "server_error",
      message: err.message,
    });
  }
};
