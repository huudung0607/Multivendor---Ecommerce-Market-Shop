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
const commonMiddleware = require("../../middlewares/client/common.middleware");
const checkoutController = require("../../controllers/client/checkout.controller");

router.use(commonMiddleware.common);
router.use("/", homeRouter);
router.use("/account", authMiddlewware.verifyToken, accountRouter);
router.use("/cart",authMiddlewware.verifyToken, cartRouter);
// ZaloPay quay ve la route cong khai (xem ghi chu trong controller)
router.get("/checkout/vnpay/return", checkoutController.vnpayReturn);
router.get("/checkout/zalopay/return", checkoutController.zalopayReturn);
router.use("/checkout", authMiddlewware.verifyToken, checkoutRouter);
router.use("/login", loginRouter);
router.use("/product", productRouter);
router.use("/products-list", productsListRouter);
router.use("/seller-dashboard", authMiddlewware.verifyToken, authMiddlewware.requireSeller, sellerDashboardRouter);
router.use("/seller-register", authMiddlewware.verifyToken, sellerRegisterRouter);
router.use("/store", storeRouter);

module.exports = router;
