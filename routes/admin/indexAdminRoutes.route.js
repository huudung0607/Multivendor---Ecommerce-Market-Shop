const router = require("express").Router();
const dashboardRoutes = require("./dashboard.route.js");
const bannersRoutes = require("./banners.route.js");
const vouchersRoutes = require("./vouchers.route.js");
const payoutsRoutes = require("./payouts.route.js");
const reviewsRoutes = require("./reviews.route.js");
const ordersRoutes = require("./orders.route.js")
const productsRoutes = require("./products.route.js");
const categoriesRoutes = require("./categories.route.js");
const sellerApplicationsRoutes = require("./seller-applications.route.js");
const storesRoutes = require("./stores.route.js");
const usersRoutes = require("./users.route.js");
const loginRoutes = require("./login.route.js");

router.use("/dashboard", dashboardRoutes);
router.use("/login", loginRoutes);
router.use("/users", usersRoutes);
router.use("/banners", bannersRoutes);
router.use("/vouchers", vouchersRoutes);
router.use("/payouts", payoutsRoutes);
router.use("/reviews", reviewsRoutes);
router.use("/orders", ordersRoutes);
router.use("/products", productsRoutes);
router.use("/categories", categoriesRoutes);
router.use("/seller-applications", sellerApplicationsRoutes);
router.use("/stores", storesRoutes);

module.exports = router;