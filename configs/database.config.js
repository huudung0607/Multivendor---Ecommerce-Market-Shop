const mongoose = require("mongoose");
const connectDB = async () => {
  try{
    await mongoose.connect(process.env.DATABASE, { dbName: "multivendor-ecommerce" });
    console.log("Connect Database Successfully:", mongoose.connection.name)
  } catch(error){
    console.log("Connect Database Unsuccessfully");
    console.log("ERROR");
  }
};

module.exports = connectDB;