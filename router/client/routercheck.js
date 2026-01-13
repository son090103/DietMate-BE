const express = require("express");
const router = express.Router();
const controller = require("./../../controller/client/Controlercheck");
const uploadIcloud = require("./../../middleware/admin/uploadicloud");
const multer = require("multer");
const upload = multer();
router.get("/getuser", controller.getUser);
router.get("/roomchat/:chuyengia_id", controller.getRoomchat);
router.post("/roomchat/:chuyengia_id", controller.postRoomchat);
router.post("/addtocart", controller.addtocart);
router.get("/getCart", controller.getCart);
router.get("/logout", controller.logout);
router.get("/menu/:slug", controller.getAllMenu);
router.get("/phanloaibuoi", controller.phanloaibuois);
router.get("/monan/:slug", controller.getMonan);
router.get("/congdong", controller.getCongdong);
router.delete("/deleteSanpham/:id", controller.deleteSanphan);
router.post("/create-payment", controller.payment);
router.get("/getLevles", controller.getLevles);
router.post("/chongoi", controller.chongoi);
router.get("/donhang", controller.donhang);
router.post(
  "/addfeedback",
  upload.array("images", 3),
  uploadIcloud.uploadIclod,
  controller.addfeedback
);

router.put("/editProfile", controller.editProfile);
router.post("/api/moderate", controller.checkFeeback);
module.exports = router;
