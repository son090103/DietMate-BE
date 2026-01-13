const router = require("./routerChuyegia");
const middle = require("./../../middleware/chuyengia/authChuyengia");
module.exports = (app) => {
  app.use("/chuyengiacheck", middle, router);
};
