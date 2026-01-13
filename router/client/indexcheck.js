const router = require("./routercheck");
const middle = require("./../../middleware/client/checkaccount");
module.exports = (app) => {
  app.use("/auth", middle.checkaccount, router);
};
