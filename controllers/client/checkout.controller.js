const Cart = require("../../models/cart.model");
const Order = require("../../models/order.model");
const SubOrder = require("../../models/sub-order.model");
const Payment = require("../../models/payment.model");
const Product = require("../../models/product.model");
const VoucherUsage = require("../../models/voucher-usage.model");
const Voucher = require("../../models/voucher.model");
const Address = require("../../models/address.model");
const cartHelper = require("../../helpers/cart.helper");
const voucherHelper = require("../../helpers/voucher.helper");
const zalopayHelper = require("../../helpers/zalopay.helper");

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
  })
}

// Tao don ZaloPay cho 1 don chua thanh toan, tra ve { ok, message, orderUrl }
const createZaloPayPayment = async(order, userId) => {
  const result = await zalopayHelper.createOrder({
    userId: userId,
    amount: order.totalAmount,
    description: `Sheepop - Thanh toan don hang ${order.orderCode}`,
    redirectUrl: `${process.env.BASE_URL || "http://localhost:3636"}/checkout/zalopay/return`,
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
    amount: order.totalAmount,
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
    const payment = req.body.payment == "zalopay" ? "zalopay" : "cod";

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
      paymentMethod: payment == "zalopay" ? "e_wallet" : "cod",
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

    // ZaloPay: neu tao don loi thi don van nam o trang thai chua thanh toan, khach thanh toan lai trong "Don hang"
    const zalo = await createZaloPayPayment(order, req.account.id);
    if(!zalo.ok){
      res.json({ code: "success", message: "Đã tạo đơn " + orderCode + " nhưng chưa tạo được thanh toán ZaloPay, bạn có thể thanh toán lại trong mục Đơn hàng", orderCode: orderCode });
      return;
    }
    res.json({ code: "success", message: "Đang chuyển sang ZaloPay...", orderCode: orderCode, orderUrl: zalo.orderUrl });
  } catch(error){
    console.log(error);

    // Hoan lai kho neu da tru nhung don chua tao xong
    if(!order || !order.subOrderIds || order.subOrderIds.length == 0){
      for (const row of reserved) {
        const update = { $inc: { stock: row.item.quantity, sold: -row.item.quantity } };
        const filter = { _id: row.item.product.id };
        if(row.item.variant){
          filter["variants._id"] = row.item.variant.id;
          update.$inc["variants.$.stock"] = row.item.quantity;
        }
        await Product.updateOne(filter, update);
      }
      await SubOrder.deleteMany({ orderId: order ? order.id : null });
    }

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

// ZaloPay chuyen khach ve day (route cong khai vi cookie SameSite=strict khong duoc gui khi tu ZaloPay quay ve).
// Khong tin tham so tren URL, luon hoi lai ZaloPay de xac nhan
module.exports.zalopayReturn = async(req, res) => {
  try{
    const payment = await Payment.findOne({ transactionId: req.query.apptransid, provider: "zalopay" });

    if(payment && payment.status == "pending"){
      const result = await zalopayHelper.queryOrder(payment.transactionId);

      if(result.return_code == 1){
        payment.status = "success";
        payment.paidAt = new Date();
        payment.rawResponse = result;
        await payment.save();

        await Order.updateOne(
          { _id: payment.orderId },
          { paymentStatus: "paid", paymentMethod: "e_wallet", paidAt: new Date() }
        );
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

  // Chuyen bang trang HTML de trinh duyet tu dieu huong (cookie strict moi duoc gui lai)
  res.send(`<!doctype html><meta charset="utf-8"><title>Đang chuyển...</title><p>Đang chuyển về đơn hàng...</p><script>location.replace("/account#orders");</script>`);
}
