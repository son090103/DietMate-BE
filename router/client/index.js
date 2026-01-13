const router = require("./clientproduct");
const middle = require("./../../middleware/client/checkaccount");
module.exports = (app) => {
  app.use("/", middle.middle, router);
};
