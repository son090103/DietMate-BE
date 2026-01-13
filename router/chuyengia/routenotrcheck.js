const express = require("express");
const router = express.Router();
const controller = require("./../../controller/chuyengia/controllerChuyeGia");
router.post("/loginChuyengia", controller.getLoginChuyengia);
module.exports = router;
