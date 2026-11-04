require('dotenv').config();
const express = require("express");
const app = express();
const port = 3636;

const connectDB = require("./configs/database.config");
const indexRoutes = require("./routes/client/index.route");

connectDB();

app.set('views', './views');
app.set('view engine', 'pug');
app.use(express.static('public'));
app.use(express.json());


app.use("", indexRoutes);

app.listen(port, ()=>{
  console.log(`Example app listening on port ${port}`)
})