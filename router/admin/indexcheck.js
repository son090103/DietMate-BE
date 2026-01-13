const router = require("./adminproducts");
const admincheck = require("../../middleware/admin/authAdmin");
module.exports = (app) => {
  app.use("/admin", admincheck, router);
};
