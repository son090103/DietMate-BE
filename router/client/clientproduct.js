const express = require("express");
const router = express.Router();
const controller = require("./../../controller/client/ControllerProducts");
// chức năng login, sử dụng phương thức post
router.post("/login", controller.login);
// đăng ký
router.post("/register", controller.register);
// chức năng quên mật khẩu
router.post("/forgot", controller.forgot);
router.post("/otp", controller.getotp);
// router.post("/resertpassword", controller.resertpassword);
router.post("/enterresertpassword", controller.enterresertpassword);
// lấy ra toàn bộ sản phẩm
router.get("/products", controller.getProducts);
// chi tiết sản phẩm
router.get("/detail/:slug", controller.getDetail);
// lấy ra các chuyên gia
router.get("/chuyengia", controller.getChuyengia);
router.get("/menu/:slug", controller.getMonAn);
module.exports = router;
