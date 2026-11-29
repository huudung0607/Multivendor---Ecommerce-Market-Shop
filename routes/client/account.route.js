const router = require("express").Router();
const accountController = require("../../controllers/client/account.controller")
const uploadMiddleware = require("../../middlewares/upload.middleware");

router.get('/', accountController.account);
// POST: cookie lax van gui kem khi trang khac dan link GET toi day
router.post('/logout', accountController.logOut);
router.patch('/profile', accountController.profilePATCH);
router.post('/avatar', uploadMiddleware.uploadSingle("avatar", "sheepop/avatars"), accountController.avatarPOST);
router.post('/change-password', accountController.changePasswordPOST);
router.patch('/orders/:id/cancel', accountController.cancelSubOrder);
router.patch('/orders/:id/confirm', accountController.confirmSubOrder);
router.post('/review', uploadMiddleware.uploadMultiple("images", "sheepop/reviews", 4), accountController.reviewPOST);
module.exports = router;
