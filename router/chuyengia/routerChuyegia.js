const express = require("express");
const router = express.Router();
const controller = require("./../../controller/chuyengia/controllerChuyeGia");
router.get("/getchaxbox", controller.getChaxbox);
router.get("/profile", controller.getProfile);
router.get("/getFriend", controller.getFriend);
module.exports = router;
