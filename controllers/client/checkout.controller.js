const Cart = require("../../models/cart.model");
const Order = require("../../models/order.model");
const SubOrder = require("../../models/sub-order.model");
const Payment = require("../../models/payment.model");
const Product = require("../../models/product.model");
const VoucherUsage = require("../../models/voucher-usage.model");
const Voucher = require("../../models/voucher.model");
const Address = require("../../models/address.model");
const City = require("../../models/city.model");
const cartHelper = require("../../helpers/cart.helper");
const voucherHelper = require("../../helpers/voucher.helper");
const zalopayHelper = require("../../helpers/zalopay.helper");
const vnpayHelper = require("../../helpers/vnpay.helper");

// Lay cac muc gio hang duoc chon (chi lay cua user dang dang nhap)
const getSelectedItems = async(userId, itemIds) => {
  if(!Array.isArray(itemIds)) itemIds = [];
  const cart = await Cart.findOne({ userId: userId });
  const selected = cart ? cart.items.filter((item) => itemIds.includes(item.id)) : [];
  return { cart, selected };
}

module.exports.checkout = async(req, res) => {
  const itemIds = req.query.items ? req.query.items.split(",") : [];
  const { selected } = await getSelectedItems(req.account.id, itemIds);

  if(selected.length == 0){
    res.redirect("/cart");
    return;
  }

  const result = await cartHelper.buildGroups(selected);
  const voucher = await voucherHelper.applyVoucher(req.query.voucher, req.account.id, result.subtotal, result.shippingFee);

  const address = await Address.findOne({ userId: req.account.id }).sort({ isDefault: -1, updatedAt: -1 });

  res.render("client/page/checkout.pug", {
    pageTitle: "Thanh Toán",
    groups: result.groups,
    subtotal: result.subtotal,
    shippingFee: result.shippingFee,
    hasError: result.hasError,
    itemIds: itemIds.join(","),
    voucherCode: voucher.ok && voucher.voucher ? voucher.voucher.code : "",
    discount: voucher.ok ? voucher.discount : 0,
    shipDiscount: voucher.ok ? voucher.shipDiscount : 0,
    address: address,
    cityList: await City.find().sort({ name: 1 }).collation({ locale: "vi" }),
  })
}

const baseUrl = () => process.env.BASE_URL || "http://localhost:3636";

// So tien con phai tra: tong don tru cac don con da huy
const amountDue = async(order) => {
  const cancelled = await SubOrder.find({ orderId: order.id, status: "cancelled" });
  return Math.max(0, cancelled.reduce((due, sub) => due - (sub.subtotal + sub.shippingFee - sub.discount), order.totalAmount));
}

// Cong thanh toan bao da nhan tien: chi danh dau don "da thanh toan" khi don con phai tra, phan du ghi vao needRefund
// shortcut: hoan tien thu cong, 2 giao dich cua cung don ve cung luc co the khong thay nhau; dung transaction + API refund khi chay that
const settlePayment = async(payment, paymentMethod) => {
  const order = await Order.findById(payment.orderId);
  const paidBefore = await Payment.exists({ orderId: payment.orderId, _id: { $ne: payment._id }, status: "success" });
  const due = !order || order.status == "cancelled" || paidBefore ? 0 : await amountDue(order);

  payment.status = "success";
  payment.paidAt = new Date();
  payment.needRefund = Math.max(0, payment.amount - due);
  if(payment.needRefund > 0) console.log("Can hoan tien:", payment.transactionId, payment.needRefund);

  // Cap nhat don truoc: neu loi thi giao dich van "pending" de xu ly lai
  if(due > 0){
    await Order.updateOne({ _id: order._id }, { paymentStatus: "paid", paymentMethod: paymentMethod, paidAt: payment.paidAt });
  }
  await payment.save();
}

// Tao link VNPay cho 1 don chua thanh toan, moi lan thanh toan can 1 ma giao dich moi
const createVnPayPayment = async(order, userId, ip) => {
  const txnRef = `${order.orderCode}${Date.now()}`;
  const amount = await amountDue(order);
  await Payment.create({
    orderId: order.id,
    userId: userId,
    method: "vnpay",
    provider: "vnpay",
    amount: amount,
    transactionId: txnRef,
  });

  return vnpayHelper.createUrl({
    txnRef: txnRef,
    amount: amount,
    orderInfo: `Thanh toan don hang ${order.orderCode}`,
    // VNPay khong nhan dia chi IPv6
    ip: ip && !ip.includes(":") ? ip : "127.0.0.1",
    returnUrl: `${baseUrl()}/checkout/vnpay/return`,
  });
}

// Tao don ZaloPay cho 1 don chua thanh toan, tra ve { ok, message, orderUrl }
const createZaloPayPayment = async(order, userId) => {
  const amount = await amountDue(order);
  const result = await zalopayHelper.createOrder({
    userId: userId,
    amount: amount,
    description: `Sheepop - Thanh toan don hang ${order.orderCode}`,
    redirectUrl: `${baseUrl()}/checkout/zalopay/return`,
  });

  if(result.return_code != 1){
    console.log(result);
    return { ok: false, message: "ZaloPay từ chối tạo đơn: " + result.return_message };
  }

  await Payment.create({
    orderId: order.id,
    userId: userId,
    method: "e_wallet",
    provider: "zalopay",
    amount: amount,
    transactionId: result.appTransId,
  });

  return { ok: true, orderUrl: result.order_url };
}

// Dat hang: kiem tra lai gia, ton kho, voucher o server roi tao Order + SubOrder
module.exports.checkoutPost = async(req, res) => {
  const reserved = []; // cac san pham da tru kho, de hoan lai neu loi
  let order = null;
  try{
    const { name, phone, city, ward, address, note } = req.body;
    const payment = ["zalopay", "vnpay"].includes(req.body.payment) ? req.body.payment : "cod";

    if(!name || name.trim().length < 2){
      res.json({ code: "error", message: "Vui lòng nhập họ tên người nhận" });
      return;
    }
    if(!/^(0|\+84)\d{9}$/.test(phone || "")){
      res.json({ code: "error", message: "Số điện thoại không hợp lệ" });
      return;
    }
    if(!city || !ward || !address){
      res.json({ code: "error", message: "Vui lòng nhập đầy đủ địa chỉ nhận hàng" });
      return;
    }

    const { cart, selected } = await getSelectedItems(req.account.id, req.body.items);
    if(selected.length == 0){
      res.json({ code: "error", message: "Bạn chưa chọn sản phẩm nào" });
      return;
    }

    const result = await cartHelper.buildGroups(selected);
    if(result.hasError){
      res.json({ code: "error", message: "Có sản phẩm trong giỏ không còn đủ hàng, vui lòng kiểm tra lại giỏ hàng" });
      return;
    }

    const voucher = await voucherHelper.applyVoucher(req.body.voucher, req.account.id, result.subtotal, result.shippingFee);
    if(!voucher.ok){
      res.json({ code: "error", message: voucher.message });
      return;
    }

    // Tru kho tung san pham (dieu kien stock du de tranh ban lo)
    for (const group of result.groups) {
      for (const item of group.items) {
        const filter = { _id: item.product.id, stock: { $gte: item.quantity } };
        const update = { $inc: { stock: -item.quantity, sold: item.quantity } };
        if(item.variant){
          filter.variants = { $elemMatch: { _id: item.variant.id, stock: { $gte: item.quantity } } };
          update.$inc["variants.$.stock"] = -item.quantity;
        }
        const done = await Product.updateOne(filter, update);
        if(done.modifiedCount == 0){
          throw new Error("OUT_OF_STOCK:" + item.product.name);
        }
        reserved.push({ filter: { _id: item.product.id, ...(item.variant ? { "variants._id": item.variant.id } : {}) }, item: item });
      }
    }

    const now = new Date();
    const orderCode = "SP" + now.toISOString().slice(2, 10).replace(/-/g, "") + Math.floor(10000 + Math.random() * 90000);

    order = new Order({
      orderCode: orderCode,
      userId: req.account.id,
      shippingAddress: {
        receiverName: name.trim(),
        receiverPhone: phone,
        province: city,
        ward: ward,
        street: address,
      },
      subtotal: result.subtotal,
      shippingFee: result.shippingFee,
      discountShipping: voucher.shipDiscount,
      discountVoucher: voucher.discount,
      voucherCode: voucher.voucher ? voucher.voucher.code : undefined,
      paymentMethod: { cod: "cod", zalopay: "e_wallet", vnpay: "vnpay" }[payment],
      note: note,
    });

    // Chia giam gia cho tung don con theo ty le tien hang
    const totalDiscount = voucher.discount + voucher.shipDiscount;
    let allocated = 0;
    const subOrderIds = [];
    for (let i = 0; i < result.groups.length; i++) {
      const group = result.groups[i];
      const isLast = i == result.groups.length - 1;
      const share = isLast ? totalDiscount - allocated : Math.round(totalDiscount * group.subtotal / result.subtotal);
      allocated += share;

      const subOrder = new SubOrder({
        subOrderCode: `${orderCode}-${i + 1}`,
        orderId: order.id,
        storeId: group.store.id,
        userId: req.account.id,
        items: group.items.map((item) => ({
          productId: item.product.id,
          variantId: item.variant ? item.variant.id : undefined,
          name: item.product.name,
          image: item.product.images[0],
          variantName: item.variant ? item.variant.name : undefined,
          price: item.unitPrice,
          quantity: item.quantity,
        })),
        shippingFee: group.shippingFee,
        discount: share,
        commissionRate: group.store.commissionRate,
        statusHistory: [{ status: "pending", by: "buyer", at: now }],
      });
      await subOrder.save();
      subOrderIds.push(subOrder.id);
    }

    order.subOrderIds = subOrderIds;
    await order.save();

    if(voucher.voucher){
      await VoucherUsage.create({
        voucherId: voucher.voucher.id,
        userId: req.account.id,
        orderId: order.id,
        discountAmount: totalDiscount,
      });
      await Voucher.updateOne({ _id: voucher.voucher.id }, { $inc: { usedCount: 1 } });
    }

    // Xoa cac muc da dat khoi gio
    await Cart.updateOne({ _id: cart.id }, { $pull: { items: { _id: { $in: selected.map((item) => item._id) } } } });

    if(payment == "cod"){
      await Payment.create({
        orderId: order.id,
        userId: req.account.id,
        method: "cod",
        amount: order.totalAmount,
      });
      res.json({ code: "success", message: "Đặt hàng thành công", orderCode: orderCode });
      return;
    }

    if(payment == "vnpay"){
      const orderUrl = await createVnPayPayment(order, req.account.id, req.ip);
      res.json({ code: "success", message: "Đang chuyển sang VNPay...", orderCode: orderCode, orderUrl: orderUrl });
      return;
    }

    // ZaloPay: neu tao don loi thi don van nam o trang thai chua thanh toan, khach thanh toan lai trong "Don hang"
    const zalo = await createZaloPayPayment(order, req.account.id);
    if(!zalo.ok){
      res.json({ code: "success", message: "Đã tạo đơn " + orderCode + " nhưng chưa tạo được thanh toán ZaloPay, bạn có thể thanh toán lại trong mục Đơn hàng", orderCode: orderCode });
      return;
    }
    res.json({ code: "success", message: "Đang chuyển sang ZaloPay...", orderCode: orderCode, orderUrl: zalo.orderUrl });
  } catch(error){
    console.log(error);

    // Don da luu thi khong bao "that bai", khach thanh toan lai trong "Don hang"
    if(order && !order.isNew){
      res.json({ code: "success", message: "Đã tạo đơn " + order.orderCode + " nhưng có lỗi ở bước sau, vui lòng kiểm tra trong mục Đơn hàng", orderCode: order.orderCode });
      return;
    }

    // Hoan lai kho neu da tru nhung don chua tao xong
    for (const row of reserved) {
      const update = { $inc: { stock: row.item.quantity, sold: -row.item.quantity } };
      const filter = { _id: row.item.product.id };
      if(row.item.variant){
        filter["variants._id"] = row.item.variant.id;
        update.$inc["variants.$.stock"] = row.item.quantity;
      }
      await Product.updateOne(filter, update);
    }
    if(order) await SubOrder.deleteMany({ orderId: order.id });

    if(String(error.message).startsWith("OUT_OF_STOCK:")){
      res.json({ code: "error", message: "Sản phẩm \"" + error.message.split(":")[1] + "\" vừa hết hàng, vui lòng kiểm tra lại giỏ" });
      return;
    }
    res.json({ code: "error", message: "Đặt hàng thất bại, vui lòng thử lại" });
  }
}

// Thanh toan lai bang ZaloPay cho don chua tra tien
module.exports.zalopayCreate = async(req, res) => {
  try{
    const order = await Order.findOne({
      _id: req.body.orderId,
      userId: req.account.id,
      paymentStatus: "unpaid",
      status: { $ne: "cancelled" },
    });

    if(!order){
      res.json({ code: "error", message: "Không tìm thấy đơn hàng cần thanh toán" });
      return;
    }

    const zalo = await createZaloPayPayment(order, req.account.id);
    if(!zalo.ok){
      res.json({ code: "error", message: zalo.message });
      return;
    }

    order.paymentMethod = "e_wallet";
    await order.save();

    res.json({ code: "success", message: "Tạo đơn thanh toán thành công", orderUrl: zalo.orderUrl });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}

// Thanh toan lai bang VNPay cho don chua tra tien
module.exports.vnpayCreate = async(req, res) => {
  try{
    const order = await Order.findOne({
      _id: req.body.orderId,
      userId: req.account.id,
      paymentStatus: "unpaid",
      status: { $ne: "cancelled" },
    });

    if(!order){
      res.json({ code: "error", message: "Không tìm thấy đơn hàng cần thanh toán" });
      return;
    }

    const orderUrl = await createVnPayPayment(order, req.account.id, req.ip);
    res.json({ code: "success", message: "Đang chuyển sang VNPay...", orderUrl: orderUrl });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}

const backToOrders = (res) => res.redirect("/account#orders");

// VNPay chuyen khach ve day (route cong khai). Chi tin du lieu khi dung chu ky va dung so tien
// shortcut: chua co IPN, khach dong trinh duyet truoc khi quay ve thi don van "chua thanh toan"; them IPN khi web co domain cong khai
module.exports.vnpayReturn = async(req, res) => {
  try{
    if(vnpayHelper.verify(req.query)){
      const payment = await Payment.findOne({ transactionId: req.query.vnp_TxnRef, provider: "vnpay" });

      if(payment && payment.status == "pending" && Number(req.query.vnp_Amount) == payment.amount * 100){
        const paid = req.query.vnp_ResponseCode == "00" && req.query.vnp_TransactionStatus == "00";
        payment.rawResponse = { ...req.query };
        if(paid){
          await settlePayment(payment, "vnpay");
        } else {
          payment.status = "failed";
          await payment.save();
        }
      }
    }
  } catch(error){
    console.log(error);
  }

  backToOrders(res);
}

// ZaloPay chuyen khach ve day (route cong khai, khong phu thuoc phien dang nhap).
// Khong tin tham so tren URL, luon hoi lai ZaloPay de xac nhan
module.exports.zalopayReturn = async(req, res) => {
  try{
    const payment = await Payment.findOne({ transactionId: req.query.apptransid, provider: "zalopay" });

    if(payment && payment.status == "pending"){
      const result = await zalopayHelper.queryOrder(payment.transactionId);

      if(result.return_code == 1){
        payment.rawResponse = result;
        await settlePayment(payment, "e_wallet");
      } else if(result.return_code == 2){
        // 2 = that bai, 3 = dang xu ly (de nguyen pending)
        payment.status = "failed";
        payment.rawResponse = result;
        await payment.save();
      }
    }
  } catch(error){
    console.log(error);
  }

  backToOrders(res);
}
