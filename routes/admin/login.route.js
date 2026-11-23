const router = require("express").Router();
const loginController = require("../../controllers/admin/login.controller");
const rateLimitMiddleware = require("../../middlewares/rate-limit.middleware");
const loginValidate = require("../../validates/admin/login.validate");

router.get("/", loginController.login);

router.post("/", rateLimitMiddleware.loginLimiter, loginValidate.loginPost, loginController.loginPost);

router.get("/logout", loginController.logOut);

router.get("/signup", loginController.signUp);

router.post("/signup/send-otp", rateLimitMiddleware.otpLimiter, loginValidate.sendOtpPost, loginController.signUpSendOtpPost);

router.post("/signup", loginValidate.signupPost, loginController.signUpPost);

router.get("/forgot-password", loginController.forgotPassword);

router.post("/forgot-password/send-otp", rateLimitMiddleware.otpLimiter, loginValidate.sendOtpPost, loginController.forgotSendOtpPost);

router.post("/forgot-password/reset", loginValidate.resetPasswordPost, loginController.resetPasswordPost);

module.exports = router;
