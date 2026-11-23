const router = require("express").Router();
const loginController = require("../../controllers/client/login.controller");
const rateLimitMiddleware = require("../../middlewares/rate-limit.middleware");
const loginValidate = require("../../validates/client/login.validate");

router.get('/', loginController.login);
router.post('/', rateLimitMiddleware.loginLimiter, loginValidate.loginPost, loginController.loginPOST);
router.post('/register', loginValidate.signupPost, loginController.registerPOST);
router.post('/register/send-otp', rateLimitMiddleware.otpLimiter, loginValidate.sendOtpPost, loginController.registerSendOtpPOST);
router.get('/forgot-password', loginController.forgotPassword);
router.post('/forgot-password/send-otp', rateLimitMiddleware.otpLimiter, loginValidate.sendOtpPost, loginController.forgotSendOtpPOST);
router.post('/forgot-password/reset', loginValidate.resetPasswordPost, loginController.resetPasswordPOST);

module.exports = router;
