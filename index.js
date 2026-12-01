require('dotenv').config();
const express = require("express");
var cookieParser = require("cookie-parser");
const moment = require("moment");

const connectDB = require("./configs/database.config");
connectDB();

const pathAdmin = require('./configs/admin.config');
const indexRoutes = require("./routes/client/index.route");
const indexAdminRoutes = require("./routes/admin/indexAdminRoutes.route");
const app = express();
const port = 3636;


app.locals.pathAdmin = pathAdmin;
app.locals.moment = moment;
// Ten va class hien thi cua trang thai don con / thanh toan
app.locals.subOrderStatus = {
  pending: { name: "Chờ xác nhận", css: "st-wait" },
  confirmed: { name: "Đã xác nhận", css: "st-wait" },
  shipping: { name: "Đang giao", css: "st-ship" },
  delivered: { name: "Đã giao", css: "st-done" },
  completed: { name: "Hoàn thành", css: "st-done" },
  cancelled: { name: "Đã hủy", css: "st-cancel" },
  returned: { name: "Hoàn trả", css: "st-cancel" },
};
app.locals.paymentName = { cod: "COD", bank_transfer: "Chuyển khoản", e_wallet: "Ví điện tử", vnpay: "VNPay" };
app.locals.formatPrice = (price) => (price || 0).toLocaleString("vi-VN") + "đ";
// Chay sau 1 proxy (dev tunnel, ngrok, nginx): lay IP that cua khach cho rate limit
app.set('trust proxy', 1);
// Tham so lap lai (?a=1&a=2) lay gia tri cuoi, de req.query luon la chuoi
app.set('query parser', (str) => Object.fromEntries(new URLSearchParams(str)));
app.set('views', './views');
app.set('view engine', 'pug');
app.use(express.static('public'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
// Express 5 khong tu tao req.body rong khi request khong co body
app.use((req, res, next) => {
  req.body = req.body || {};
  next();
});

app.use("", indexRoutes);
app.use(`/${pathAdmin}`, indexAdminRoutes);

app.listen(port, ()=>{
  console.log(`Example app listening on port ${port}`)
})

app.use(`/${pathAdmin}`, (req,res) => {
  res.status(404).render("admin/page/error404.pug", {
    pageTitle: "Không tìm thấy trang",
  });
});

app.use("", async(req,res) => {
  res.status(404).render("client/page/error404.pug", {
    pageTitle: "Không tìm thấy trang",
  });
});