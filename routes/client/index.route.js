const router = require("express").Router();
const homeRouter = require("./home.route");
const accountRouter = require('./account.route');
const cartRouter = require("./cart.route")
const checkoutRouter = require("./checkout.route");
const loginRouter = require("./login.route");
const productRouter = require("./product.route");
const productsListRouter = require("./products-list.route");
const sellerDashboardRouter = require("./seller-dashboard.route");
const sellerRegisterRouter = require("./seller-register.route");
const storeRouter = require("./store.route");
const authMiddlewware = require("../../middlewares/client/auth.middleware");

router.use("/", homeRouter);
router.use("/account", authMiddlewware.verifyToken, accountRouter);
router.use("/cart",authMiddlewware.verifyToken, cartRouter);
router.use("/checkout", authMiddlewware.verifyToken, checkoutRouter);
router.use("/login", loginRouter);
router.use("/product", authMiddlewware.verifyToken, productRouter);
router.use("/products-list", productsListRouter);
router.use("/seller-dashboard", authMiddlewware.verifyToken, sellerDashboardRouter);
router.use("/seller-register", authMiddlewware.verifyToken, sellerRegisterRouter);
router.use("/store", storeRouter);

module.exports = router;
