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
const authMiddleware = require("../../middlewares/admin/auth.middleware");

router.use("/dashboard", authMiddleware.verifyToken, dashboardRoutes);
router.use("/login", loginRoutes);
router.use("/users", authMiddleware.verifyToken, usersRoutes);
router.use("/banners", authMiddleware.verifyToken, bannersRoutes);
router.use("/vouchers", authMiddleware.verifyToken, vouchersRoutes);
router.use("/payouts", authMiddleware.verifyToken, payoutsRoutes);
router.use("/reviews", authMiddleware.verifyToken, reviewsRoutes);
router.use("/orders", authMiddleware.verifyToken, ordersRoutes);
router.use("/products", authMiddleware.verifyToken, productsRoutes);
router.use("/categories", authMiddleware.verifyToken, categoriesRoutes);
router.use("/seller-applications", authMiddleware.verifyToken, sellerApplicationsRoutes);
router.use("/stores", authMiddleware.verifyToken, storesRoutes);

module.exports = router;