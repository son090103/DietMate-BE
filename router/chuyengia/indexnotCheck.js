const router = require("./routenotrcheck");
module.exports = (app) => {
  app.use("/chuyengia", router);
};
