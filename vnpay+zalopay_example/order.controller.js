// const {generateOTP} = require("../../helpers/generate.helper");
// const Order = require("../../models/order.model");
// const {Tour} = require("../../models/tour.model");
// const City = require("../../models/city.model");
// const axios = require('axios').default; // npm install axios
// const CryptoJS = require('crypto-js'); // npm install crypto-js
// const moment = require('moment'); // npm install moment

// module.exports.createPost = async(req, res) =>{
//   try{
//     let existCode = true;
//     while(existCode){
//       req.body.code = "DH" + generateOTP(10);
//       const existOrderCode = await Order.findOne({
//         code: req.body.code,
//       })
//       if(!existOrderCode){
//         existCode = false;
//       }
//     }

//     let itemError = false;
//     for(const item of req.body.items){
//       const tourInfo = await Tour.findOne({
//         _id: item.tourId,
//         deleted: false,
//         status: "active",
//       })
//       if(tourInfo){
//         item.priceNewAdult = tourInfo.priceNewAdult;
//         item.priceNewChildren = tourInfo.priceNewChildren;
//         item.priceNewBaby = tourInfo.priceNewBaby;
//         item.departureDate = tourInfo.departureDate;
//         item.name = tourInfo.name;
//         item.avatar = tourInfo.avatar;
//         item.slug = tourInfo.slug;
//       }
//       else{
//         itemError = true;
//       }
//     }
//     if(itemError){
//       res.json({
//         code: "error",
//         message: "Tour đã đặt không hợp lệ",
//       })
//       return;
//     } 

//     req.body.subTotal = req.body.items.reduce((total, item) => total + item.quantity.adult * item.priceNewAdult + item.quantity.children * item.priceNewChildren + item.quantity.baby * item.priceNewBaby, 0);

//     req.body.discount = 0;

//     req.body.total = req.body.subTotal - req.body.discount;

//     req.body.paymentStatus = "unpaid";

//     req.body.status = "initial";

//     await Order.create(req.body);

//     res.json({
//       code: "success",
//       message: "Đặt hàng thành công",
//       orderCode: req.body.code
//     })
//   }
//   catch(error){
//     console.log(error);
//     res.json({
//       code: "error",
//       message: "Dữ liệu không hợp lệ",
//     })
//   } 
// }

// module.exports.success = async (req, res) => {
//   try {
//     const { orderCode, phone } = req.query;

//     const orderDetail = await Order.findOne({
//       code: orderCode,
//       phone: phone,
//       deleted: false
//     });

//     if(orderDetail) {
//       switch (orderDetail.paymentMethod) {
//         case "money":
//           orderDetail.paymentMethodName = "Thanh toán tiền mặt";
//           break;
//         case "vnpay":
//           orderDetail.paymentMethodName = "VNPay";
//           break;
//         case "zalopay":
//           orderDetail.paymentMethodName = "ZaloPay";
//           break;
//         case "bank":
//           orderDetail.paymentMethodName = "Chuyển khoản ngân hàng";
//           break;
//       }

//       switch (orderDetail.paymentStatus) {
//         case "unpaid":
//           orderDetail.paymentStatusName = "Chưa thanh toán";
//           break;
//         case "paid":
//           orderDetail.paymentStatusName = "Đã thanh toán";
//           break;
//       }

//       switch (orderDetail.status) {
//         case "initial":
//           orderDetail.statusName = "Khởi tạo";
//           break;
//         case "done":
//           orderDetail.statusName = "Hoàn thành";
//           break;
//         case "cancel":
//           orderDetail.statusName = "Hủy";
//           break;
//       }

//       orderDetail.createdAtFormat = moment(orderDetail.createdAt).format("HH:mm - DD/MM/YYYY");

//       for(const item of orderDetail.items) {
//         const tourInfo = await Tour.findOne({
//           _id: item.tourId
//         });
    
//         if(tourInfo) {
//           item.departureDateFormat = moment(item.departureDate).format("DD/MM/YYYY");
    
//           const city = await City.findOne({
//             _id: item.locationFrom
//           });
//           item.locationFromName = city.name;
//         }
//       }

//       res.render("client/pages/order-success", {
//         pageTitle: "Đặt hàng thành công",
//         orderDetail: orderDetail
//       });
//     } else {
//       res.redirect("/");
//     }
//   } catch (error) {
//     console.log(error);
//     res.redirect("/");
//   }
// }

// module.exports.paymentZalopay = async (req, res) => {
//   try {
//     const { orderCode, phone } = req.query;

//     const orderDetail = await Order.findOne({
//       code: orderCode,
//       phone: phone,
//       deleted: false,
//       paymentMethod: "zalopay",
//       paymentStatus: "unpaid",
//     });
    
//     if(!orderDetail){
//       res.redirect("/");
//       return;
//     }

//     const config = {
//       app_id: process.env.ZALOPAY_APP_ID,
//       key1: process.env.ZALOPAY_KEY1,
//       key2: process.env.ZALOPAY_KEY2,
//       endpoint: process.env.ZALOPAY_ENDPOINT,
//     };

//     const embed_data = {
//       redirecturl: `${process.env.DOMAIN_WEBSITE}/order/success?orderCode=${orderCode}&phone=${phone}`,
//     };

//     const items = [];
//     const transID = Math.floor(Math.random() * 1000000);
//     const order = {
//       app_id: config.app_id,
//       app_trans_id: `${moment().format('YYMMDD')}_${transID}`, // yyMMdd_xxxx
//       app_user: orderCode,
//       app_time: Date.now(), // milliseconds
//       item: JSON.stringify(items),
//       embed_data: JSON.stringify(embed_data),
//       amount: orderDetail.total,
//       description: `Thanh toan don hang ${orderCode}`,
//       bank_code: "",
//       callback_url: `${process.env.DOMAIN_WEBSITE}/order/payment-zalopay-result`
//     };

//     // app_id|app_trans_id|app_user|amount|app_time|embed_data|item
//     const data = config.app_id + "|" + order.app_trans_id + "|" + order.app_user + "|" + order.amount + "|" + order.app_time + "|" + order.embed_data + "|" + order.item;
//     order.mac = CryptoJS.HmacSHA256(data, config.key1).toString();

//     const response = await axios.post(config.endpoint, null, { params: order });

//     if(response.data.return_code != 1){
//       res.redirect("/");
//       return;
//     }

//     res.redirect(response.data.order_url);

//   } catch (error) {
//     console.log(error);
//     res.redirect("/");
//   }
// }

// module.exports.paymentZalopayResultPost = async(req, res) => {
//   let result = {};

//   const config = {
//       key2: process.env.ZALOPAY_KEY2,
//     };

//   try {
//     let dataStr = req.body.data;
//     let reqMac = req.body.mac;

//     let mac = CryptoJS.HmacSHA256(dataStr, config.key2).toString();
//     console.log("mac =", mac);


//     // kiểm tra callback hợp lệ (đến từ ZaloPay server)
//     if (reqMac !== mac) {
//       // callback không hợp lệ
//       result.return_code = -1;
//       result.return_message = "mac not equal";
//     }
//     else {
//       // thanh toán thành công
//       // merchant cập nhật trạng thái cho đơn hàng
//       let dataJson = JSON.parse(dataStr, config.key2);
//       const orderCode = dataJson.app_user;

//       await Order.updateOne({
//         code: orderCode},{
//         paymentStatus: "paid",
//       });

//       result.return_code = 1;
//       result.return_message = "success";
//     }
//   } catch (ex) {
//     result.return_code = 0; // ZaloPay server sẽ callback lại (tối đa 3 lần)
//     result.return_message = ex.message;
//   }

//   // thông báo kết quả cho ZaloPay server
//   res.json(result);
// }

// module.exports.paymentVnpay = async (req, res) => {
//   try {
//     const { orderCode, phone } = req.query;

//     const orderDetail = await Order.findOne({
//       code: orderCode,
//       phone: phone,
//       deleted: false,
//       paymentMethod: "vnpay",
//       paymentStatus: "unpaid"
//     });

//     if(!orderDetail) {
//       res.redirect("/");
//       return;
//     }

//     var ipAddr = req.headers['x-forwarded-for'] ||
//         req.connection.remoteAddress ||
//         req.socket.remoteAddress ||
//         req.connection.socket.remoteAddress;
    
//     var tmnCode = "VGPBIINU";
//     var secretKey = "ECPVKIOWUMEPPUIYPGLMNUXILZDADTMD";
//     var vnpUrl = "https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html";
//     var returnUrl = `${process.env.DOMAIN_WEBSITE}/order/payment-vnpay-result`;

//     var date = new Date();

//     var createDate = moment(date).format('YYYYMMDDHHmmss');
//     var orderId = orderDetail.code;
//     var amount = orderDetail.total;
//     var bankCode = "";
    
//     var orderInfo = `Thanh toan don hang ${orderDetail.code}`;
//     var orderType = "other";
//     var locale = 'vn';
//     var currCode = 'VND';
//     var vnp_Params = {};
//     vnp_Params['vnp_Version'] = '2.1.0';
//     vnp_Params['vnp_Command'] = 'pay';
//     vnp_Params['vnp_TmnCode'] = tmnCode;
//     // vnp_Params['vnp_Merchant'] = ''
//     vnp_Params['vnp_Locale'] = locale;
//     vnp_Params['vnp_CurrCode'] = currCode;
//     vnp_Params['vnp_TxnRef'] = orderId;
//     vnp_Params['vnp_OrderInfo'] = orderInfo;
//     vnp_Params['vnp_OrderType'] = orderType;
//     vnp_Params['vnp_Amount'] = amount * 100;
//     vnp_Params['vnp_ReturnUrl'] = returnUrl;
//     vnp_Params['vnp_IpAddr'] = ipAddr;
//     vnp_Params['vnp_CreateDate'] = createDate;
//     if(bankCode !== null && bankCode !== ''){
//         vnp_Params['vnp_BankCode'] = bankCode;
//     }

//     vnp_Params = sortObject(vnp_Params);

//     var querystring = require('qs');
//     var signData = querystring.stringify(vnp_Params, { encode: false });
//     var crypto = require("crypto");     
//     var hmac = crypto.createHmac("sha512", secretKey);
//     var signed = hmac.update(new Buffer(signData, 'utf-8')).digest("hex"); 
//     vnp_Params['vnp_SecureHash'] = signed;
//     vnpUrl += '?' + querystring.stringify(vnp_Params, { encode: false });

//     res.redirect(vnpUrl)
//   } catch (error) {
//     console.log(error);
//     res.redirect("/");
//   }
// }

// module.exports.paymentVnpayResult = async (req, res) => {
//   var vnp_Params = req.query;
//   var secureHash = vnp_Params['vnp_SecureHash'];

//   delete vnp_Params['vnp_SecureHash'];
//   delete vnp_Params['vnp_SecureHashType'];

//   vnp_Params = sortObject(vnp_Params);
//   var secretKey = "ECPVKIOWUMEPPUIYPGLMNUXILZDADTMD";
//   var querystring = require('qs');
//   var signData = querystring.stringify(vnp_Params, { encode: false });
//   var crypto = require("crypto");     
//   var hmac = crypto.createHmac("sha512", secretKey);
//   var signed = hmac.update(new Buffer(signData, 'utf-8')).digest("hex");     
    

//   if(secureHash === signed){
//     var orderId = vnp_Params['vnp_TxnRef'];
//     var rspCode = vnp_Params['vnp_ResponseCode'];
//     if(rspCode == "00") {
//       await Order.updateOne({
//         code: orderId
//       }, {
//         paymentStatus: "paid"
//       })
//       const orderDetail = await Order.findOne({
//         code: orderId
//       })
//       res.redirect(`${process.env.DOMAIN_WEBSITE}/order/success?orderCode=${orderId}&phone=${orderDetail.phone}`);
//     } else {

//     }
//   }
//   else {
//       res.status(200).json({RspCode: '97', Message: 'Fail checksum'})
//   }
// }

// function sortObject(obj) {
//     let sorted = {};
//     let str = [];
//     let key;

//     for (key in obj) {
//         if (Object.prototype.hasOwnProperty.call(obj, key)) {
//             str.push(encodeURIComponent(key));
//         }
//     }

//     str.sort();

//     for (key = 0; key < str.length; key++) {
//         const rawKey = decodeURIComponent(str[key]);
//         sorted[str[key]] = encodeURIComponent(obj[rawKey]).replace(/%20/g, "+");
//     }

//     return sorted;
// }
