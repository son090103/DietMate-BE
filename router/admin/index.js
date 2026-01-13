const router = require("./notcheck");
module.exports = (app) => {
  app.use("/adminnotcheck", router);
};
