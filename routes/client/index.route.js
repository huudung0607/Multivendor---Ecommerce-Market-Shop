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

router.use("/", homeRouter);
router.use("/account", accountRouter);
router.use("/cart", cartRouter);
router.use("/checkout", checkoutRouter);
router.use("/login", loginRouter);
router.use("/product", productRouter);
router.use("/products-list", productsListRouter);
router.use("/seller-dashboard", sellerDashboardRouter);
router.use("/seller-register", sellerRegisterRouter);
router.use("/store", storeRouter);
module.exports = router;
