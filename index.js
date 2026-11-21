require('dotenv').config();
const express = require("express");
var cookieParser = require("cookie-parser");

const connectDB = require("./configs/database.config");
connectDB();

const pathAdmin = require('./configs/admin.config');
const indexRoutes = require("./routes/client/index.route");
const indexAdminRoutes = require("./routes/admin/indexAdminRoutes.route");
const app = express();
const port = 3636;


app.locals.pathAdmin = pathAdmin;
app.set('views', './views');
app.set('view engine', 'pug');
app.use(express.static('public'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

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