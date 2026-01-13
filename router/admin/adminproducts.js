const express = require("express");
const router = express.Router();
const controller = require("./../../controller/admin/controllerAdmin");
const uploadIcloud = require("./../../middleware/admin/uploadicloud");
const multer = require("multer");
const upload = multer();
router.post(
  "/createproduct",
  upload.array("thumbnails", 10),
  uploadIcloud.uploadIclod,
  controller.createproduct
);
router.get("/getAllUser", controller.getAlluser);
router.post("/changestatus/:id", controller.changeStatus);
router.get("/profile", controller.getProfile);
router.get("/getAllMonan", controller.getMonAn);
router.get("/getSanpham", controller.getSanpham);
router.get("/getDoanhso", controller.getDoanhSo);
router.post("/changeaction/:id", controller.changestatus);
router.post(
  "/thembaiviet",
  upload.array("images", 2),
  uploadIcloud.uploadIclod,
  controller.thembaiviet
);
router.get("/block", controller.getBlock);
router.post("/deleteblock/:id", controller.deleteBlock);
router.get("/sanpham/:id", controller.getDetailSanpham);
router.put(
  "/sanpham/:id",
  upload.array("thumbnails", 3),
  uploadIcloud.uploadIclod,
  controller.putDetailSanpham
);
router.delete("/sanpham/:id", controller.deleteSanpham);

module.exports = router;
