require('dotenv').config();
const express = require("express");
var cookieParser = require("cookie-parser");

const connectDB = require("./configs/database.config");
connectDB();

const indexRoutes = require("./routes/client/index.route");
const app = express();
const port = 3636;



app.set('views', './views');
app.set('view engine', 'pug');
app.use(express.static('public'));
app.use(express.json());
app.use(cookieParser());

app.use("", indexRoutes);

app.listen(port, ()=>{
  console.log(`Example app listening on port ${port}`)
})